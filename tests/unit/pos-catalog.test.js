import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categoryTree } from '../../lib/category-tree.js';

process.env.DB_NAME = `pos-catalog-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);
const Database = (await import('../../lib/db/index.js')).default;
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { setVariantAttributes } = await import('../../lib/product-catalog.js');
const { ensureCategoryHierarchy, posCategoryLevel, posProduct } = await import('../../lib/pos-catalog.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

test('category tree: any depth, paths, descendants, and loops never hang', () => {
  const tree = categoryTree([
    { id: 1, name: 'Shirt' }, { id: 2, name: 'Formal', parent_id: 1 }, { id: 3, name: 'Plain', parent_id: 2 },
    { id: 4, name: 'Orphan', parent_id: 99 }, { id: 5, name: 'LoopA', parent_id: 6 }, { id: 6, name: 'LoopB', parent_id: 5 },
  ]);
  assert.deepEqual(tree.pathOf(3).map((c) => c.name), ['Shirt', 'Formal', 'Plain']);
  assert.deepEqual(tree.descendants(1).sort(), [1, 2, 3]);
  assert.deepEqual(tree.children(null).map((c) => c.name), ['Orphan', 'Shirt']);
  assert.equal(tree.flat().find((c) => c.id === 3).label, 'Shirt › Formal › Plain');
  assert.ok(tree.pathOf(5).length <= 2);
});

test('POS catalog: one level at a time, real variants with size, colour, price and stock', async () => {
  await ensureRetailCommerceSchema(db);
  await ensureCategoryHierarchy(db);
  const cat = async (name, parent = null) => (await db.run('INSERT INTO product_categories (name, parent_id, is_active) VALUES (?, ?, 1)', [name, parent])).lastInsertRowid;
  const shirt = await cat('UT Shirt');
  const formal = await cat('UT Formal', shirt);
  const plain = await cat('UT Plain', formal);
  await cat('UT Empty', shirt);
  const pid = (await db.run("INSERT INTO products (name, category_id, base_price, unit, is_available) VALUES ('UT Classic White', ?, 1200, 'pcs', 1)", [plain])).lastInsertRowid;
  const variant = async (name, price, attrs) => {
    const id = (await db.run("INSERT INTO product_variants (product_id, variant_name, sku, price, tracking_mode, stock_unit) VALUES (?, ?, ?, ?, 'none', 'pcs')", [pid, name, `UT-${name}`, price])).lastInsertRowid;
    await setVariantAttributes(db, id, attrs);
    return id;
  };
  const m = await variant('White M', 1200, { Colour: 'White', Size: 'M' });
  await variant('Navy L', 1250, { Colour: 'Navy', Size: 'L' });

  const root = await posCategoryLevel(db, {});
  const top = root.categories.find((c) => c.name === 'UT Shirt');
  assert.equal(top.product_count, 1);
  assert.equal(root.products.length, 0, 'the top level shows categories, not products');
  const shirtLevel = await posCategoryLevel(db, { categoryId: shirt });
  assert.deepEqual(shirtLevel.categories.map((c) => c.name), ['UT Formal'], 'empty categories are hidden');
  const plainLevel = await posCategoryLevel(db, { categoryId: plain });
  assert.deepEqual(plainLevel.path.map((c) => c.name), ['UT Shirt', 'UT Formal', 'UT Plain']);
  assert.equal(plainLevel.products[0].title, 'UT Classic White');
  assert.equal(plainLevel.products[0].price, 1200);
  assert.equal(plainLevel.products[0].price_max, 1250);

  const detail = await posProduct(db, pid);
  const white = detail.variants.find((v) => v.id === m);
  assert.equal(white.available_stock, 0);
  assert.deepEqual(white.attributes.map((a) => [a.name, a.value]).sort(), [['Colour', 'White'], ['Size', 'M']]);
  await assert.rejects(posCategoryLevel(db, { categoryId: 999999 }), (e) => e.status === 404);
  await db.run('UPDATE products SET is_available = 0 WHERE id = ?', [pid]);
  await assert.rejects(posProduct(db, pid), (e) => e.status === 404);
});
