/**
 * Product category hierarchy helpers (any depth). Categories carry an optional
 * `parent_id`; a category whose parent is missing or inactive is shown at the
 * top level, so a bad link never hides products. Dependency-free: safe in
 * client components and server code.
 */
export function categoryTree(categories = []) {
  const byId = new Map(categories.map((c) => [Number(c.id), c]));
  const parentOf = (c) => {
    const parent = Number(c?.parent_id) || null;
    return parent && parent !== Number(c.id) && byId.has(parent) ? parent : null;
  };
  const children = new Map();
  for (const c of categories) {
    const key = parentOf(c);
    children.set(key, [...(children.get(key) || []), c]);
  }
  for (const list of children.values()) list.sort((a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0) || String(a.name).localeCompare(String(b.name)));
  /** Root-first chain of categories ending at `id` (cycle-safe). */
  const pathOf = (id) => {
    const out = [];
    const seen = new Set();
    let current = byId.get(Number(id));
    while (current && !seen.has(Number(current.id))) {
      seen.add(Number(current.id));
      out.unshift(current);
      current = byId.get(parentOf(current));
    }
    return out;
  };
  /** `id` and every category below it. */
  const descendants = (id) => {
    const out = [];
    const stack = [Number(id)];
    const seen = new Set();
    while (stack.length) {
      const next = stack.pop();
      if (seen.has(next)) continue;
      seen.add(next);
      out.push(next);
      for (const child of children.get(next) || []) stack.push(Number(child.id));
    }
    return out;
  };
  /** Depth-first list for selects: [{ ...category, depth, label: 'Shirt › Formal' }]. */
  const flat = () => {
    const out = [];
    const walk = (key, depth, seen) => {
      for (const c of children.get(key) || []) {
        if (seen.has(Number(c.id))) continue;
        const next = new Set(seen).add(Number(c.id));
        out.push({ ...c, depth, label: pathOf(c.id).map((p) => p.name).join(' › ') });
        walk(Number(c.id), depth + 1, next);
      }
    };
    walk(null, 0, new Set());
    return out;
  };
  return { byId, children: (id) => children.get(id == null ? null : Number(id)) || [], pathOf, descendants, flat, parentOf };
}
