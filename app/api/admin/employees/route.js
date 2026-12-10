import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import bcrypt from 'bcryptjs';
import { getPrimaryAdminId, isPrimaryAdmin, normalizeStaffPin, requireRetailStaffRole, OWNER_LEVEL_ROLES, removeStaff } from '@/lib/employees.js';
import { ensurePayrollSchema } from '@/lib/payroll.js';
import { ensureHrmSchema } from '@/lib/hrm.js';
import { requireAuth } from '@/lib/api-guard.js';
import { getLocationAccess, requestSelection } from '@/lib/locations/scope.js';
import { assignableBranches, isHqAdmin, primaryBranches, setPrimaryBranch, afterPrimaryBranchChange } from '@/lib/locations/staff-branch.js';

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'employees.manage' });
    if (auth.error) return auth.error;

    const db = Database.getInstance();
    await ensurePayrollSchema(db);
    await ensureHrmSchema(db);
    const primaryId = await getPrimaryAdminId(db);

    const employees = await db.all(`
      SELECT u.id, u.username, u.full_name, u.role, u.email, u.phone, u.is_active, u.created_at,
             u.salary, u.hire_date, u.position, u.department_id, u.designation_id,
             dep.name AS department_name, des.name AS designation_name
      FROM users u
      LEFT JOIN departments dep ON dep.id = u.department_id
      LEFT JOIN designations des ON des.id = u.designation_id
      ORDER BY u.id ASC
    `);

    // Primary branch (People › Staff): derived from location grants, never written on read.
    const access = await getLocationAccess(db, auth.user);
    const primary = await primaryBranches(db, access, employees);
    const selection = await requestSelection(db, request, access, auth.user.id).catch(() => null);
    const active = access.tree.locations.filter((l) => l.status === 'active');
    const counts = {};
    for (const p of primary.values()) if (p.primary_location_id != null) counts[p.primary_location_id] = (counts[p.primary_location_id] || 0) + 1;

    return NextResponse.json({
      primary_admin_id: primaryId,
      employees: employees.map((e) => ({
        ...e,
        is_active: Number(e.is_active) === 1,
        is_primary_admin: Number(e.id) === Number(primaryId),
        ...primary.get(Number(e.id)),
      })),
      branches: active.map((l) => ({ id: Number(l.id), name: l.name, code: l.code, is_main: Number(l.is_default) === 1, employee_count: counts[l.id] || 0 })),
      assignable_branches: assignableBranches(access, auth.user),
      can_assign_any_branch: isHqAdmin(access, auth.user),
      selected_location_id: selection?.type === 'location' ? Number(selection.id) : null,
    });
  } catch (error) {
    console.error('Get employees error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch employees' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'employees.manage' });
    if (auth.error) return auth.error;

    const data = await request.json();
    data.role = requireRetailStaffRole(data.role);
    if (auth.user.role !== 'admin' && OWNER_LEVEL_ROLES.includes(data.role)) {
      return NextResponse.json({ error: 'Only the owner (admin) can create admin or manager accounts.' }, { status: 403 });
    }
    const db = Database.getInstance();
    await ensurePayrollSchema(db);
    await ensureHrmSchema(db);

    // Check if username already exists
    const existing = await db.get('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [data.username]);
    if (existing) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 400 }
      );
    }

    const pin = normalizeStaffPin(data.pin, { required: true });
    // Every new employee gets a primary branch the caller may assign (checked on the server).
    const access = await getLocationAccess(db, auth.user);
    const branchId = Number(data.primary_location_id);
    if (!Number.isInteger(branchId) || branchId <= 0) {
      return NextResponse.json({ error: 'Choose the branch this employee works at.', code: 'branch_required' }, { status: 400 });
    }
    if (!assignableBranches(access, auth.user).some((b) => b.id === branchId)) {
      return NextResponse.json({ error: 'You cannot assign staff to that branch.', code: 'branch_forbidden' }, { status: 403 });
    }
    const hashedPassword = bcrypt.hashSync(pin, 10);

    const result = await db.transaction(async (tx) => {
    const created = await tx.run(`
      INSERT INTO users (
        username, full_name, role, password_hash, email, phone, is_active,
        salary, hire_date, position, department_id, designation_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      data.username,
      data.full_name,
      data.role,
      hashedPassword,
      data.email || null,
      data.phone || null,
      data.is_active ? 1 : 0,
      data.salary === '' || data.salary == null ? null : Number(data.salary),
      data.hire_date || null,
      data.position || null,
      data.department_id ? Number(data.department_id) : null,
      data.designation_id ? Number(data.designation_id) : null,
    ]);
    await setPrimaryBranch(tx, access, auth.user, { userId: created.lastInsertRowid, locationId: branchId, reason: 'New employee' });
    return created;
    });
    afterPrimaryBranchChange();

    const employee = await db.get(`
      SELECT id, username, full_name, role, email, phone, is_active, created_at,
             salary, hire_date, position, department_id, designation_id
      FROM users WHERE id = ?
    `, [result.lastInsertRowid]);

    return NextResponse.json({ 
      message: 'Employee created successfully',
      employee 
    }, { status: 201 });
  } catch (error) {
    console.error('Create employee error:', error);
    if (error?.status) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json(
      { error: 'Failed to create employee' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'employees.manage' });
    if (auth.error) return auth.error;

    const data = await request.json();
    data.role = requireRetailStaffRole(data.role);
    const db = Database.getInstance();
    await ensurePayrollSchema(db);
    await ensureHrmSchema(db);
    const target = await db.get('SELECT role FROM users WHERE id = ?', [data.id]);
    if (auth.user.role !== 'admin' && (OWNER_LEVEL_ROLES.includes(target?.role) || OWNER_LEVEL_ROLES.includes(data.role))) {
      return NextResponse.json({ error: 'Only the owner (admin) can change admin or manager accounts.' }, { status: 403 });
    }

    // Check if username is taken by another user
    const existing = await db.get('SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?', [data.username, data.id]);
    if (existing) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 400 }
      );
    }

    const salary = data.salary === '' || data.salary == null ? null : Number(data.salary);

    // Update with or without PIN
    const pin = normalizeStaffPin(data.pin);
    if (pin) {
      const hashedPassword = bcrypt.hashSync(pin, 10);

      await db.run(`
        UPDATE users
        SET username = ?, full_name = ?, role = ?, password_hash = ?,
            email = ?, phone = ?, is_active = ?, salary = ?, hire_date = ?, position = ?
        WHERE id = ?
      `, [
        data.username,
        data.full_name,
        data.role,
        hashedPassword,
        data.email || null,
        data.phone || null,
        data.is_active ? 1 : 0,
        salary,
        data.hire_date || null,
        data.position || null,
        data.id
      ]);
      await db.run('DELETE FROM sessions WHERE user_id = ?', [data.id]);
    } else {
      await db.run(`
        UPDATE users
        SET username = ?, full_name = ?, role = ?,
            email = ?, phone = ?, is_active = ?, salary = ?, hire_date = ?, position = ?
        WHERE id = ?
      `, [
        data.username,
        data.full_name,
        data.role,
        data.email || null,
        data.phone || null,
        data.is_active ? 1 : 0,
        salary,
        data.hire_date || null,
        data.position || null,
        data.id
      ]);
    }

    const employee = await db.get(`
      SELECT id, username, full_name, role, email, phone, is_active, created_at,
             salary, hire_date, position
      FROM users WHERE id = ?
    `, [data.id]);

    return NextResponse.json({ 
      message: 'Employee updated successfully',
      employee 
    });
  } catch (error) {
    console.error('Update employee error:', error);
    if (error?.status) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json(
      { error: 'Failed to update employee' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'employees.manage' });
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Employee ID is required.' }, { status: 400 });
    }

    // Prefer /api/admin/employees/[id] — keep this for compatibility
    const db = Database.getInstance();
    const userId = Number(id);

    const existing = await db.get('SELECT id, role FROM users WHERE id = ?', [userId]);
    if (!existing) {
      return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
    }
    if (auth.user.role !== 'admin' && OWNER_LEVEL_ROLES.includes(existing.role)) {
      return NextResponse.json({ error: 'Only the owner (admin) can delete admin or manager accounts.' }, { status: 403 });
    }
    if (await isPrimaryAdmin(db, userId)) {
      return NextResponse.json(
        {
          error: 'The main admin account is protected and cannot be deleted.',
          code: 'primary_admin_protected',
        },
        { status: 403 }
      );
    }

    const outcome = await removeStaff(db, userId);
    return NextResponse.json({
      outcome,
      message: outcome === 'deleted'
        ? 'Employee deleted successfully.'
        : 'This person has past sales or records, so they were deactivated instead of deleted. Their name stays on old receipts.',
    });
  } catch (error) {
    console.error('Delete employee error:', error);
    const msg = String(error?.message || '');
    if (/FOREIGN KEY|foreign key/i.test(msg)) {
      return NextResponse.json(
        {
          error: 'This employee is linked to past sales or records, so they cannot be deleted. Deactivate them instead.',
          code: 'employee_in_use',
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to delete employee' },
      { status: 500 }
    );
  }
}
