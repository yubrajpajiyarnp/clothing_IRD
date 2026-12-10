const BAG_KEY = 'shop99_bag';

export function readBag() {
  try {
    const lines = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
    return Array.isArray(lines) && lines.length <= 50 && lines.every((line) =>
      line && Number.isSafeInteger(line.variant_id) && line.variant_id > 0 &&
      Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99 &&
      (line.branch_id == null || (Number.isSafeInteger(line.branch_id) && line.branch_id > 0))
    ) ? lines : [];
  } catch {
    return [];
  }
}

export function writeBag(lines) {
  localStorage.setItem(BAG_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event('shop-bag-change'));
}

/** Same item from the same branch = one line. A line without branch_id is from before branches (main store). */
const sameLine = (line, id, branchId) => line.variant_id === id && (line.branch_id ?? null) === (branchId ?? null);

export function addToBag(variantId, quantity, available, branchId = null) {
  const id = Number(variantId);
  const count = Number(quantity);
  if (!Number.isSafeInteger(id) || id < 1 || !Number.isInteger(count) || count < 1) {
    return { ok: false, message: 'Choose an option and a valid quantity.' };
  }
  const bag = readBag();
  const branch = branchId == null ? null : Number(branchId);
  const existing = bag.find((line) => sameLine(line, id, branch));
  if (!existing && bag.length >= 50) return { ok: false, message: 'Your bag can hold up to 50 different items.' };
  const next = (existing?.quantity || 0) + count;
  if (next > 99 || next > Number(available)) return { ok: false, message: 'That quantity is not available. Check your bag or choose fewer.' };
  if (existing) existing.quantity = next;
  else bag.push(branch == null ? { variant_id: id, quantity: count } : { variant_id: id, quantity: count, branch_id: branch });
  try {
    writeBag(bag);
    return { ok: true, message: 'Added to your bag.' };
  } catch {
    return { ok: false, message: 'Could not save your bag in this browser. Please enable local storage and try again.' };
  }
}
