'use client';

/**
 * Product categories as a tree (any depth): Shirt › Formal › Plain. The POS
 * product browser walks this tree level by level. Products are assigned to a
 * category in Products; a category is shown at the POS once it holds
 * sellable products somewhere below it.
 */
import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import { ChevronRight, Edit, FolderTree, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { useConfirm } from '@/components/ui/confirm';
import { friendlyMessage, friendlyFromError } from '@/lib/friendly-message';
import { apiJson } from '@/lib/authed-fetch';
import { categoryTree } from '@/lib/category-tree';

export default function ProductCategoriesPage() {
  const { addToast } = useToast();
  const { confirm } = useConfirm();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null); // { id?, name, parent_id, category_group }
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let live = true;
    apiJson('/api/admin/categories')
      .then((d) => { if (live) setCategories(d.categories || []); })
      .catch((error) => addToast(friendlyFromError(error, 'load_failed')))
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [version, addToast]);

  const tree = useMemo(() => categoryTree(categories), [categories]);
  const rows = tree.flat();
  // A category cannot move inside itself or below itself.
  const blocked = form?.id ? new Set(tree.descendants(form.id)) : new Set();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { addToast(friendlyMessage('validation', { description: 'Give the category a name.' })); return; }
    setSaving(true);
    try {
      await apiJson('/api/admin/categories', {
        method: form.id ? 'PUT' : 'POST',
        body: JSON.stringify({ id: form.id, name: form.name.trim(), parent_id: Number(form.parent_id) || null, category_group: form.category_group }),
      });
      addToast(friendlyMessage('save_success', { description: form.id ? 'Category updated.' : 'Category added.' }));
      setForm(null);
      setVersion((v) => v + 1);
    } catch (error) { addToast(friendlyFromError(error, 'save_failed')); }
    finally { setSaving(false); }
  };

  const remove = async (c) => {
    if (!await confirm({ title: `Delete "${c.name}"?`, tone: 'delete' })) return;
    try { await apiJson(`/api/admin/categories?id=${c.id}`, { method: 'DELETE' }); setVersion((v) => v + 1); }
    catch (error) { addToast(friendlyFromError(error, 'delete_failed')); }
  };

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">Product categories</h1>
              <p className="mt-1 text-gray-700">Nest categories as deep as you need, e.g. Shirt › Formal › Plain. The billing screen opens them one level at a time.</p>
            </div>
            <button type="button" onClick={() => setForm({ name: '', parent_id: '', category_group: undefined })} className="flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-gray-800">
              <Plus className="h-5 w-5" aria-hidden /> <span>Add category</span>
            </button>
          </div>

          {form && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div role="dialog" aria-label={form.id ? 'Edit category' : 'Add category'} className="w-full max-w-lg rounded-2xl bg-white p-6">
                <h2 className="mb-5 text-xl font-bold text-gray-800">{form.id ? 'Edit category' : 'Add category'}</h2>
                <form onSubmit={submit} noValidate className="space-y-4">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-gray-700">Name *</span>
                    <input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 w-full rounded-lg border border-gray-300 px-3 text-gray-900" placeholder="e.g. Formal" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-gray-700">Inside</span>
                    <select value={form.parent_id || ''} onChange={(e) => setForm({ ...form, parent_id: e.target.value })} className="h-11 w-full rounded-lg border border-gray-300 px-3 text-gray-900">
                      <option value="">Top level</option>
                      {rows.filter((c) => !blocked.has(Number(c.id))).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </label>
                  <p className="text-xs text-gray-500">Names are unique across the shop, so use “Casual Plain” if “Plain” already exists elsewhere.</p>
                  <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-gray-900 px-6 py-3 text-white hover:bg-gray-800 disabled:opacity-50">{saving ? 'Saving…' : form.id ? 'Update' : 'Create'}</button>
                    <button type="button" onClick={() => setForm(null)} className="flex-1 rounded-lg bg-gray-200 px-6 py-3 text-gray-700 hover:bg-gray-300">Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <ul className="divide-y divide-gray-100">
              {rows.map((c) => (
                <li key={c.id} className="flex items-center gap-2 px-4 py-3 hover:bg-gray-50" style={{ paddingLeft: `${1 + c.depth * 1.5}rem` }}>
                  {c.depth > 0 && <ChevronRight className="h-4 w-4 shrink-0 text-gray-300" aria-hidden />}
                  <span className="min-w-0 flex-1 truncate font-medium text-gray-900">{c.name}</span>
                  {tree.children(c.id).length > 0 && <span className="text-xs text-gray-500">{tree.children(c.id).length} inside</span>}
                  <button type="button" aria-label={`Edit ${c.name}`} onClick={() => setForm({ id: c.id, name: c.name, parent_id: tree.parentOf(c) || '', category_group: c.category_group })} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Edit className="h-4 w-4" aria-hidden /></button>
                  <button type="button" aria-label={`Delete ${c.name}`} onClick={() => remove(c)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden /></button>
                </li>
              ))}
            </ul>
            {!loading && rows.length === 0 && (
              <div className="py-12 text-center"><FolderTree className="mx-auto mb-4 h-12 w-12 text-gray-400" aria-hidden /><p className="text-gray-700">No categories yet. Add one like Shirt or Pant.</p></div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
