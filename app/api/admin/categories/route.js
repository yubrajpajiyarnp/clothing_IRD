import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureColumn } from '@/lib/db/schema-helpers.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { normalizeMasterCategory, DEFAULT_MASTER_CATEGORY } from '@/lib/master-categories.js';
import { ensureCategoryHierarchy } from '@/lib/pos-catalog.js';
import { categoryTree } from '@/lib/category-tree.js';

/**
 * Validate a requested parent: null for top level, otherwise an active
 * category that is not this one or below it (no loops).
 */
async function resolveParent(db, parentId, selfId = null) {
  if (parentId === undefined) return undefined;
  const id = Number(parentId) || null;
  if (!id) return null;
  const rows = await db.all('SELECT id, name, parent_id FROM product_categories WHERE is_active = 1');
  const tree = categoryTree(rows);
  if (!tree.byId.has(id)) throw Object.assign(new Error('Parent category not found.'), { status: 400 });
  if (selfId && tree.descendants(selfId).includes(id)) throw Object.assign(new Error('A category cannot be placed inside itself or one of its subcategories.'), { status: 400 });
  if (tree.pathOf(id).length >= 8) throw Object.assign(new Error('Categories can be nested at most 8 levels deep.'), { status: 400 });
  return id;
}

/** Ensure the master-category ("food group") column exists before we read/write it. */
async function ensureFoodGroup(db) {
  try {
    await ensureColumn(db, 'product_categories', 'category_group', `TEXT DEFAULT '${DEFAULT_MASTER_CATEGORY}'`);
  } catch (e) {
    console.warn('ensureFoodGroup:', e?.message || e);
  }
}

// GET - List all categories
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { permission: 'catalog.view', locationAware: 'company' });
    if (auth.error) return auth.error;

    const db = Database.getInstance();
    await ensureFoodGroup(db);
    await ensureCategoryHierarchy(db).catch((e) => console.warn('ensureCategoryHierarchy:', e?.message || e));

    let categories;
    try {
      categories = await db.all(`
        SELECT id, name, parent_id, display_order, icon, is_active, created_at,
               COALESCE(category_group, '${DEFAULT_MASTER_CATEGORY}') AS category_group
        FROM product_categories
        WHERE is_active = 1
        ORDER BY display_order ASC, name ASC
      `);
    } catch (e) {
      // Column may be missing when app DB user cannot ALTER — still list categories.
      console.warn('categories category_group select:', e?.message || e);
      categories = await db.all(`
        SELECT id, name, display_order, icon, is_active, created_at
        FROM product_categories
        WHERE is_active = 1
        ORDER BY display_order ASC, name ASC
      `);
      categories = (categories || []).map((c) => ({ ...c, category_group: DEFAULT_MASTER_CATEGORY }));
    }

    return NextResponse.json({ categories });
  } catch (error) {
    return handleRouteError(error, 'Failed to fetch categories');
  }
}

// POST - Create new category
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { permission: 'catalog.manage' });
    if (auth.error) return auth.error;

    const { name, icon, display_order, category_group, parent_id } = await request.json();

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    const db = Database.getInstance();
    await ensureFoodGroup(db);
    await ensureRetailCommerceSchema(db); // SQLite: online_enabled column
    await ensureCategoryHierarchy(db);
    const parentId = (await resolveParent(db, parent_id)) ?? null;

    // A category is soft-deleted, while its name remains unique in the
    // database. Creating that same name again should restore it instead of
    // trying to insert a duplicate row.
    const existing = await db.get(
      'SELECT id, is_active FROM product_categories WHERE name = ?',
      [name.trim()]
    );

    if (existing && Number(existing.is_active) === 1) {
      return NextResponse.json(
        { error: 'Category name already exists' },
        { status: 400 }
      );
    }

    // Get max display order if not provided
    let order = display_order;
    if (!order) {
      const maxOrder = await db.get(
        'SELECT MAX(display_order) as max_order FROM product_categories'
      );
      order = (maxOrder?.max_order || 0) + 1;
    }

    if (existing) {
      await db.run(`
        UPDATE product_categories
        SET icon = ?, display_order = ?, is_active = 1, category_group = ?, parent_id = ?
        WHERE id = ?
      `, [icon || null, order, normalizeMasterCategory(category_group), parentId, existing.id]);

      const category = await db.get(
        'SELECT * FROM product_categories WHERE id = ?',
        [existing.id]
      );

      return NextResponse.json({
        message: 'Category restored successfully',
        category
      });
    }

    // Insert a brand-new category.
    const result = await db.run(`
      INSERT INTO product_categories (name, icon, display_order, is_active, category_group, online_enabled, parent_id)
      VALUES (?, ?, ?, 1, ?, 1, ?)
    `, [name.trim(), icon || null, order, normalizeMasterCategory(category_group), parentId]);

    const category = await db.get(
      'SELECT * FROM product_categories WHERE id = ?',
      [result.lastInsertRowid]
    );

    return NextResponse.json({
      message: 'Category created successfully',
      category
    }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Failed to create category');
  }
}

// PUT - Update category
export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { permission: 'catalog.manage' });
    if (auth.error) return auth.error;

    const { id, name, icon, display_order, category_group, parent_id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    const db = Database.getInstance();
    await ensureFoodGroup(db);
    await ensureCategoryHierarchy(db);
    const parentId = await resolveParent(db, parent_id, Number(id));

    // Check if category exists
    const existing = await db.get(
      'SELECT id FROM product_categories WHERE id = ?',
      [id]
    );

    if (!existing) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check if new name conflicts with another category
    const conflict = await db.get(
      'SELECT id FROM product_categories WHERE name = ? AND id != ? AND is_active = 1',
      [name.trim(), id]
    );

    if (conflict) {
      return NextResponse.json(
        { error: 'Category name already exists' },
        { status: 400 }
      );
    }

    // Update category
    await db.run(`
      UPDATE product_categories
      SET name = ?, icon = ?, display_order = COALESCE(NULLIF(?, 0), display_order), category_group = ?,
          parent_id = CASE WHEN ? = 1 THEN ? ELSE parent_id END
      WHERE id = ?
    `, [name.trim(), icon || null, Number(display_order) || 0, normalizeMasterCategory(category_group), parentId === undefined ? 0 : 1, parentId ?? null, id]);

    const category = await db.get(
      'SELECT * FROM product_categories WHERE id = ?',
      [id]
    );

    return NextResponse.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    return handleRouteError(error, 'Failed to update category');
  }
}

// DELETE - Delete category
export async function DELETE(request) {
  try {
    const auth = await requireAuth(request, { permission: 'catalog.manage' });
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    const db = Database.getInstance();

    // Check if category has any products
    const itemCount = await db.get(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
      [id]
    );

    if (itemCount && itemCount.count > 0) {
      return NextResponse.json(
        { error: `Cannot delete category. ${itemCount.count} products are using this category.` },
        { status: 400 }
      );
    }

    await ensureCategoryHierarchy(db);
    const childCount = await db.get('SELECT COUNT(*) AS count FROM product_categories WHERE parent_id = ? AND is_active = 1', [id]);
    if (childCount && Number(childCount.count) > 0) {
      return NextResponse.json(
        { error: `Cannot delete category. Move or delete its ${childCount.count} subcategories first.` },
        { status: 400 }
      );
    }

    // Soft delete - mark as inactive
    await db.run(
      'UPDATE product_categories SET is_active = 0 WHERE id = ?',
      [id]
    );

    return NextResponse.json({
      message: 'Category deleted successfully'
    });
  } catch (error) {
    return handleRouteError(error, 'Failed to delete category');
  }
}
