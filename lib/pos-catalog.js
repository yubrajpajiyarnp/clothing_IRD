/**
 * Read model for the POS product browser: one category level at a time, and
 * one product with its sellable variants (size, colour, price, stock).
 * Read-only. Prices shown here are previews; the canonical quote and checkout
 * re-price and re-check stock on the server.
 */
import { ensureColumn } from '@/lib/db/schema-helpers.js';
import { ensureRetailInventorySchema, getDefaultLocation, getSellableStockBulk } from '@/lib/retail-inventory.js';
import { categoryTree } from '@/lib/category-tree.js';

const ensured = new WeakSet();
/** SQLite: add `parent_id` (and `image_url`) to categories. PostgreSQL: migration 013. */
export async function ensureCategoryHierarchy(db) {
  if (!db || ensured.has(db)) return;
  if (db.driver !== 'postgres') {
    await ensureRetailInventorySchema(db); // variant columns read below (tracking_mode) on a fresh database
    await ensureColumn(db, 'product_categories', 'parent_id', 'INTEGER');
    await ensureColumn(db, 'product_categories', 'image_url', 'TEXT');
  }
  ensured.add(db);
}

const SELLABLE = "COALESCE(p.merchandising_type, 'simple') <> 'purged' AND p.is_available = 1 AND EXISTS(SELECT 1 FROM product_variants listed WHERE listed.product_id = p.id AND listed.merchandising_active = 1)";
const VARIANT_PRICE = 'COALESCE(v.price, p.base_price + COALESCE(v.price_modifier, 0), 0)';

async function activeCategories(db) {
  await ensureCategoryHierarchy(db);
  return db.all('SELECT id, name, parent_id, icon, image_url, display_order FROM product_categories WHERE is_active = 1');
}

/**
 * One level of the browser. `categoryId` null = top level; 'none' = products
 * without an active category. Returns the path, the child categories that hold
 * sellable products (with counts), and the products placed directly here.
 * At the top level, `filters` lists the collections (top categories with
 * sub-categories); `collections: true` flattens them into their sub-categories.
 */
export async function posCategoryLevel(db, { categoryId = null, page = 1, limit = 48, stockLocationId = null, collections = false } = {}) {
  const categories = await activeCategories(db);
  const tree = categoryTree(categories);
  const none = categoryId === 'none';
  const id = none ? null : Number(categoryId) || null;
  if (id && !tree.byId.has(id)) throw Object.assign(new Error('Category not found.'), { status: 404 });
  const counts = new Map((await db.all(`SELECT p.category_id, COUNT(*) AS n FROM products p WHERE ${SELLABLE} GROUP BY p.category_id`))
    .map((row) => [row.category_id == null ? null : Number(row.category_id), Number(row.n)]));
  const subtotal = (cid) => tree.descendants(cid).reduce((sum, d) => sum + (counts.get(d) || 0), 0);
  const known = new Set(categories.map((c) => Number(c.id)));
  const loose = [...counts.entries()].filter(([cid]) => cid == null || !known.has(cid)).reduce((sum, [, n]) => sum + n, 0);
  const children = none ? [] : tree.children(id).map((c) => ({ id: c.id, name: c.name, icon: c.icon, image_url: c.image_url, product_count: subtotal(c.id), has_children: tree.children(c.id).length > 0 }))
    .filter((c) => c.product_count > 0);
  if (!id && !none && loose > 0) children.push({ id: 'none', name: 'Other items', icon: null, image_url: null, product_count: loose, has_children: false });

  // Top-level categories that hold sub-categories act as collection filters (Women, Men...).
  const filters = id || none ? [] : tree.children(null)
    .filter((c) => subtotal(c.id) > 0 && tree.children(c.id).some((k) => subtotal(k.id) > 0))
    .map((c) => ({ id: c.id, name: c.name, product_count: subtotal(c.id) }));

  let products = [];
  let hasMore = false;
  if (collections && !id && !none) {
    // "All" view: each collection is replaced by its sub-categories, so the cashier skips one level.
    // Presentation only: the tiles keep their own ids, and the hierarchy is unchanged.
    const filterIds = new Set(filters.map((f) => Number(f.id)));
    const tiles = [];
    for (const top of children) {
      if (!filterIds.has(Number(top.id))) { tiles.push(top); continue; }
      for (const c of tree.children(top.id)) {
        const n = subtotal(c.id);
        if (n > 0) tiles.push({ id: c.id, name: c.name, icon: c.icon, image_url: c.image_url, product_count: n, has_children: tree.children(c.id).length > 0, collection: top.name });
      }
    }
    // Products placed directly on a collection stay reachable as products.
    if (filterIds.size) {
      const ids = [...filterIds];
      const size = Math.min(96, Math.max(1, Number(limit) || 48));
      const offset = (Math.max(1, Number(page) || 1) - 1) * size;
      const rows = await db.all(`SELECT p.id, p.name AS title, p.brand, p.image_url FROM products p WHERE ${SELLABLE} AND p.category_id IN (${ids.map(() => '?').join(',')}) ORDER BY p.name, p.id LIMIT ? OFFSET ?`,
        [...ids, size + 1, offset]);
      hasMore = rows.length > size;
      products = await withVariantSummary(db, rows.slice(0, size), stockLocationId);
    }
    return { category: null, path: [], filters, categories: tiles, products, has_more: hasMore };
  }
  if (id || none) {
    const where = none ? `(p.category_id IS NULL OR p.category_id NOT IN (SELECT id FROM product_categories WHERE is_active = 1))` : 'p.category_id = ?';
    const size = Math.min(96, Math.max(1, Number(limit) || 48));
    const offset = (Math.max(1, Number(page) || 1) - 1) * size;
    const rows = await db.all(`SELECT p.id, p.name AS title, p.brand, p.image_url FROM products p WHERE ${SELLABLE} AND ${where} ORDER BY p.name, p.id LIMIT ? OFFSET ?`,
      [...(none ? [] : [id]), size + 1, offset]);
    hasMore = rows.length > size;
    products = await withVariantSummary(db, rows.slice(0, size), stockLocationId);
  }
  return {
    category: id ? { id, name: tree.byId.get(id).name } : none ? { id: 'none', name: 'Other items' } : null,
    path: id ? tree.pathOf(id).map((c) => ({ id: c.id, name: c.name })) : none ? [{ id: 'none', name: 'Other items' }] : [],
    filters, categories: children, products, has_more: hasMore,
  };
}

async function withVariantSummary(db, products, stockLocationId = null) {
  if (!products.length) return [];
  const ids = products.map((p) => p.id);
  const variants = await db.all(`SELECT v.id, v.product_id, ${VARIANT_PRICE} AS price FROM product_variants v JOIN products p ON p.id = v.product_id
    WHERE v.product_id IN (${ids.map(() => '?').join(',')}) AND v.merchandising_active = 1`, ids);
  const locationId = stockLocationId || (await getDefaultLocation(db)).id;
  const stock = await getSellableStockBulk(db, variants.map((v) => v.id), { locationId });
  return products.map((p) => {
    const own = variants.filter((v) => Number(v.product_id) === Number(p.id));
    const prices = own.map((v) => Number(v.price));
    return { ...p, variant_count: own.length, available_stock: own.reduce((sum, v) => sum + Number(stock[v.id] || 0), 0),
      price: prices.length ? Math.min(...prices) : 0, price_max: prices.length ? Math.max(...prices) : 0,
      single_variant_id: own.length === 1 ? own[0].id : null };
  });
}

/** One product with every sellable variant, its attributes (size, colour...), price and stock. */
export async function posProduct(db, productId, { stockLocationId = null } = {}) {
  const categories = await activeCategories(db);
  const product = await db.get(`SELECT p.id, p.name AS title, p.brand, p.image_url, p.category_id FROM products p WHERE p.id = ? AND ${SELLABLE}`, [Number(productId) || -1]);
  if (!product) throw Object.assign(new Error('This product is not available for sale.'), { status: 404 });
  const variants = await db.all(`SELECT v.id, v.variant_name, v.sku, v.barcode, v.tracking_mode, v.is_default, ${VARIANT_PRICE} AS price, v.mrp
    FROM product_variants v JOIN products p ON p.id = v.product_id WHERE v.product_id = ? AND v.merchandising_active = 1 ORDER BY v.is_default DESC, v.id`, [product.id]);
  const ids = variants.map((v) => v.id);
  const attrs = ids.length ? await db.all(`SELECT va.variant_id, a.id AS attribute_id, a.name, a.display_order AS attribute_order, av.id AS value_id, av.value, av.short_code, av.swatch, av.display_order AS value_order
    FROM variant_attribute_values va JOIN product_attributes a ON a.id = va.attribute_id JOIN product_attribute_values av ON av.id = va.attribute_value_id
    WHERE va.variant_id IN (${ids.map(() => '?').join(',')}) ORDER BY a.display_order, a.id, av.display_order, av.id`, ids) : [];
  const locationId = stockLocationId || (await getDefaultLocation(db)).id;
  const stock = await getSellableStockBulk(db, ids, { locationId });
  const tree = categoryTree(categories);
  return {
    product: { ...product, path: product.category_id && tree.byId.has(Number(product.category_id)) ? tree.pathOf(product.category_id).map((c) => ({ id: c.id, name: c.name })) : [] },
    variants: variants.map((v) => ({
      ...v, price: Number(v.price), mrp: v.mrp == null ? null : Number(v.mrp), available_stock: Number(stock[v.id] || 0),
      attributes: attrs.filter((a) => Number(a.variant_id) === Number(v.id)).map(({ variant_id: _drop, ...a }) => a),
    })),
  };
}
