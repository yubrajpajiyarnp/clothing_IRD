'use client';

/**
 * POS product browser: Category → Subcategory → … → Product → Size.
 *
 * Collections (top categories that hold sub-categories, such as Women or Men)
 * are pill filters above the grid. "All" shows every collection's
 * sub-categories at once; a filter shows only its own. The breadcrumb path is
 * kept relative to the selected filter. Changing the filter resets the path,
 * never the bill.
 *
 * One screen at a time inside the billing workspace. Tapping an available size
 * adds that exact SKU to the bill (same cart path as a barcode scan) and stays
 * on the size screen. Back goes up one step; Next returns to the top
 * categories. The bill is owned by the POS and never touched here.
 * Stock shown is a preview; the quote and checkout re-check on the server.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Home, Loader2, Package } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { formatCurrency } from '@/lib/currency';
import { toPublicImageUrl } from '@/lib/public-image-url.js';

const COLOUR = /colou?r|shade/i;
const FULL_SIZE = { XXS: 'Extra Small', XS: 'Extra Small', S: 'Small', M: 'Medium', L: 'Large', XL: 'Extra Large', XXL: 'Double XL', '2XL': 'Double XL', XXXL: 'Triple XL', '3XL': 'Triple XL', '4XL': '4X Large', FS: 'Free Size' };

export default function PosCatalog({ controllerRef, inCart = {}, onAdd, disabled = false }) {
  const [filter, setFilter] = useState('all'); // 'all' or a collection category id
  const [filters, setFilters] = useState([]); // [{ id, name }]
  const [path, setPath] = useState([]); // [{ id, name }] below the filter
  const [productId, setProductId] = useState(null);
  const [level, setLevel] = useState({ key: null, data: null, error: '' });
  const [item, setItem] = useState({ id: null, data: null, error: '' });
  const [colour, setColour] = useState(null); // { productId, valueId }
  const [added, setAdded] = useState(null); // variant id just added (brief tick)
  // A product opened from search moves the breadcrumb to its own category, so Back shows its siblings.
  const followProduct = useRef(false);
  const key = path.length ? String(path[path.length - 1].id) : `root:${filter}`;
  const filtersRef = useRef(filters);
  const filterRef = useRef(filter);
  useEffect(() => { filtersRef.current = filters; filterRef.current = filter; }, [filters, filter]);

  // The POS opens a product from search, and resets the browser after a sale.
  useEffect(() => {
    if (!controllerRef) return;
    controllerRef.current = {
      openProduct: (id) => { followProduct.current = true; setProductId(Number(id) || null); },
      reset: () => { setPath([]); setProductId(null); },
    };
  }, [controllerRef]);

  useEffect(() => {
    let live = true;
    const query = key === 'root:all' ? '?view=collections' : `?category=${encodeURIComponent(key.startsWith('root:') ? key.slice(5) : key)}`;
    apiJson(`/api/admin/pos/catalog${query}`)
      .then((data) => {
        if (!live) return;
        if (key === 'root:all') setFilters(data.filters || []);
        setLevel({ key, data, error: '' });
      })
      .catch((e) => { if (live) setLevel({ key, data: null, error: e.error || 'Could not load this category.' }); });
    return () => { live = false; };
  }, [key]);

  useEffect(() => {
    if (!productId) return undefined;
    let live = true;
    apiJson(`/api/admin/pos/catalog?product=${productId}`)
      .then((data) => {
        if (!live) return;
        setItem({ id: productId, data, error: '' });
        if (followProduct.current) {
          followProduct.current = false;
          // Show the product under its own collection: stay on "All" or switch to that collection.
          const full = data.product.path || [];
          const top = full[0] && filtersRef.current.find((f) => Number(f.id) === Number(full[0].id));
          if (top) {
            if (filterRef.current !== 'all' && Number(filterRef.current) !== Number(top.id)) setFilter(top.id);
            setPath(full.slice(1));
          } else {
            if (filterRef.current !== 'all') setFilter('all');
            setPath(full);
          }
        }
      })
      .catch((e) => { if (live) setItem({ id: productId, data: null, error: e.error || 'Could not load this product.' }); });
    return () => { live = false; };
  }, [productId]);

  const back = () => {
    if (productId) return setProductId(null);
    setPath((p) => p.slice(0, -1));
  };
  const next = () => { setProductId(null); setPath([]); };
  const chooseFilter = (value) => { setFilter(value); setProductId(null); setPath([]); };
  const openCategory = (c) => setPath((p) => [...p, { id: c.id, name: c.name }]);
  const atRoot = !productId && !path.length;
  const product = productId && item.id === productId ? item.data : null;

  const add = (variant) => {
    const p = product.product;
    onAdd({
      variantId: variant.id, productName: p.title, variantName: variant.variant_name, sku: variant.sku, barcode: variant.barcode,
      price: Number(variant.price), mrp: Number(variant.mrp) || 0, trackingMode: variant.tracking_mode || 'none',
      stock: variant.available_stock, imageUrl: p.image_url, category: p.path?.map((c) => c.name).join(' › '),
    });
    setAdded(variant.id);
    setTimeout(() => setAdded((v) => (v === variant.id ? null : v)), 1200);
  };

  const filterName = filter === 'all' ? 'All' : filters.find((f) => Number(f.id) === Number(filter))?.name || 'Categories';
  const crumbs = [{ id: 'root', name: filterName }, ...path];
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {filters.length > 0 && (
        <div role="group" aria-label="Collection filter" className="flex shrink-0 gap-2 overflow-x-auto px-3 pt-3 [scrollbar-width:none] sm:px-5">
          {[{ id: 'all', name: 'All' }, ...filters].map((f) => {
            const active = String(f.id) === String(filter);
            return <button key={f.id} type="button" aria-pressed={active} onClick={() => chooseFilter(f.id)}
              className={`h-10 shrink-0 rounded-full border px-5 text-sm font-semibold transition active:scale-[0.97] ${active ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'}`}>
              {f.name}
            </button>;
          })}
        </div>
      )}
      <nav aria-label="Product categories path" className="flex shrink-0 items-center gap-1 overflow-x-auto px-3 pt-3 text-sm sm:px-5">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1 && !productId;
          return <span key={c.id} className="flex shrink-0 items-center gap-1">
            {i > 0 && <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden />}
            <button type="button" aria-current={last ? 'page' : undefined} disabled={last}
              onClick={() => { setProductId(null); setPath(path.slice(0, i)); }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2 ${last ? 'font-semibold text-gray-900' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}>
              {i === 0 && <Home className="h-4 w-4" aria-hidden />}{c.name}
            </button>
          </span>;
        })}
        {productId && <span className="flex shrink-0 items-center gap-1"><ChevronRight className="h-4 w-4 text-gray-300" aria-hidden /><span className="px-2 font-semibold text-gray-900">{product?.product.title || '…'}</span></span>}
      </nav>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-5">
        {productId
          ? <ProductScreen state={item} product={product} inCart={inCart} disabled={disabled} added={added} onAdd={add}
            colour={colour?.productId === productId ? colour.valueId : null} setColour={(valueId) => setColour({ productId, valueId })} />
          : <LevelScreen state={level} current={key} onCategory={openCategory} onProduct={(p) => setProductId(p.id)} inCart={inCart} />}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-200 bg-white px-3 py-2.5 sm:px-5">
        <button type="button" onClick={back} disabled={atRoot}
          className="inline-flex h-12 min-w-[7.5rem] items-center justify-center gap-2 rounded-xl border-2 border-gray-300 bg-white px-5 text-base font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-40">
          <ArrowLeft className="h-5 w-5" aria-hidden />Back
        </button>
        <button type="button" onClick={next} disabled={atRoot}
          className="inline-flex h-12 min-w-[7.5rem] items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 text-base font-semibold text-white hover:bg-gray-800 disabled:opacity-40">
          Next<ArrowRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

function Thumb({ src, alt, className = '' }) {
  const url = toPublicImageUrl(src);
  const [failed, setFailed] = useState(null);
  return (
    <div className={`flex items-center justify-center overflow-hidden bg-gray-100 text-gray-300 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && failed !== url ? <img src={url} alt={alt} loading="lazy" onError={() => setFailed(url)} className="h-full w-full object-contain" /> : <Package className="h-1/3 w-1/3" aria-hidden />}
    </div>
  );
}

function LevelScreen({ state, current, onCategory, onProduct, inCart }) {
  if (state.key !== current) return <div className="grid h-full min-h-[12rem] place-items-center"><Loader2 className="h-7 w-7 animate-spin text-gray-400" aria-label="Loading" /></div>;
  if (state.error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{state.error}</p>;
  const { categories = [], products = [], has_more: more } = state.data;
  if (!categories.length && !products.length) {
    return <div className="py-16 text-center text-gray-500"><Package className="mx-auto mb-3 h-12 w-12 opacity-30" aria-hidden /><p className="font-semibold">No products to sell here yet</p><p className="text-sm">Scan a barcode or search above. Admins arrange categories in Product categories.</p></div>;
  }
  return (
    <div className="space-y-5">
      {categories.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {categories.map((c) => (
            <button key={c.id} type="button" onClick={() => onCategory(c)}
              className="flex min-h-[7.5rem] flex-col items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 text-center transition hover:border-gray-400 active:scale-[0.98]">
              {c.image_url
                ? <Thumb src={c.image_url} alt="" className="h-16 w-16 rounded-xl" />
                : <span className="grid h-14 w-14 place-items-center rounded-full bg-gray-100 text-2xl font-semibold text-gray-600">{c.icon && /\p{Extended_Pictographic}/u.test(c.icon) ? c.icon : String(c.name).trim().charAt(0).toUpperCase()}</span>}
              <span className="text-base font-semibold leading-tight text-gray-900">{c.name}</span>
              <span className="text-xs text-gray-400">{c.product_count} {c.product_count === 1 ? 'item' : 'items'}</span>
            </button>
          ))}
        </div>
      )}
      {products.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {products.map((p) => {
            const out = Number(p.available_stock) <= 0;
            const count = inCart.byProduct?.[p.id] || 0;
            return (
              <button key={p.id} type="button" onClick={() => onProduct(p)}
                className={`relative overflow-hidden rounded-2xl border bg-white p-2 text-left transition hover:border-gray-400 active:scale-[0.98] ${count ? 'border-emerald-400' : 'border-gray-200'}`}>
                <div className="relative">
                  <Thumb src={p.image_url} alt="" className={`aspect-square w-full rounded-xl ${out ? 'opacity-50 grayscale' : ''}`} />
                  {count > 0 && <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">×{count}</span>}
                </div>
                <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-tight text-gray-900">{p.title}</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-gray-900">{formatCurrency(p.price)}{p.price_max > p.price && <span className="text-xs font-medium text-gray-500"> – {formatCurrency(p.price_max)}</span>}</p>
                <p className={`text-xs ${out ? 'font-semibold text-red-600' : 'text-gray-500'}`}>{out ? 'Sold out' : `${p.available_stock} in stock`}</p>
              </button>
            );
          })}
        </div>
      )}
      {more && <p className="text-center text-sm text-gray-500">More items in this category. Search above to find the rest.</p>}
    </div>
  );
}

function ProductScreen({ state, product, inCart, disabled, added, onAdd, colour, setColour }) {
  if (!product && !state.error) return <div className="grid h-full min-h-[12rem] place-items-center"><Loader2 className="h-7 w-7 animate-spin text-gray-400" aria-label="Loading product" /></div>;
  if (state.error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{state.error}</p>;
  const { product: p, variants } = product;
  const left = (v) => Number(v.available_stock) - (inCart.byVariant?.[v.id] || 0);

  // Colours: values of a colour attribute, in catalog order.
  const colours = [];
  for (const v of variants) for (const a of v.attributes) {
    if (COLOUR.test(a.name) && !colours.some((c) => c.value_id === a.value_id)) colours.push(a);
  }
  colours.sort((a, b) => (a.value_order || 0) - (b.value_order || 0));
  const colourOf = (v) => v.attributes.find((a) => COLOUR.test(a.name))?.value_id;
  const firstStocked = colours.find((c) => variants.some((v) => colourOf(v) === c.value_id && left(v) > 0)) || colours[0];
  const chosen = colours.length ? (colours.some((c) => c.value_id === colour) ? colour : firstStocked.value_id) : null;
  const shown = chosen ? variants.filter((v) => colourOf(v) === chosen) : variants;
  const prices = shown.map((v) => Number(v.price));
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);

  const sizeOf = (v) => {
    const rest = v.attributes.filter((a) => !COLOUR.test(a.name));
    if (rest.length) {
      const abbr = rest.map((a) => a.short_code || a.value).join(' / ');
      const full = rest.map((a) => FULL_SIZE[String(a.short_code || a.value).toUpperCase()] || (a.short_code && a.short_code !== a.value ? a.value : '')).filter(Boolean).join(' / ');
      return { abbr, full };
    }
    const name = String(v.variant_name || '').trim();
    return { abbr: name && name !== 'Standard' ? name : 'Standard', full: FULL_SIZE[name.toUpperCase()] || '' };
  };
  const single = shown.length === 1 && !shown[0].attributes.some((a) => !COLOUR.test(a.name));

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,39fr)_minmax(0,61fr)]">
      <div className="flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 sm:h-64 md:aspect-[4/5] md:h-auto">
        <Thumb src={p.image_url} alt={p.title} className="h-full w-full bg-gray-50" />
      </div>
      <div className="min-w-0 space-y-4">
        <div>
          <h2 className="text-2xl font-bold leading-tight text-gray-900">{p.title}</h2>
          {p.brand && <p className="text-sm text-gray-500">{p.brand}</p>}
          <p className="mt-1 text-xl font-bold tabular-nums text-gray-900">{formatCurrency(lo)}{hi > lo && <span className="text-base font-semibold text-gray-500"> – {formatCurrency(hi)}</span>}</p>
        </div>

        {colours.length > 1 && (
          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">Colour</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Colour">
              {colours.map((c) => {
                const active = c.value_id === chosen;
                const any = variants.some((v) => colourOf(v) === c.value_id && left(v) > 0);
                return <button key={c.value_id} type="button" aria-pressed={active} onClick={() => setColour(c.value_id)}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl border-2 px-3 text-sm font-semibold ${active ? 'border-gray-900 bg-gray-50 text-gray-900' : 'border-gray-200 text-gray-700 hover:border-gray-400'} ${any ? '' : 'opacity-50'}`}>
                  <span className="h-5 w-5 rounded-full border border-gray-300" style={{ background: c.swatch || 'transparent' }} aria-hidden />{c.value}
                </button>;
              })}
            </div>
          </div>
        )}
        {colours.length === 1 && <p className="text-sm text-gray-600">Colour: <strong className="text-gray-900">{colours[0].value}</strong></p>}

        {single ? (() => {
          const v = shown[0];
          const remaining = left(v);
          return <button type="button" disabled={disabled || remaining <= 0} onClick={() => onAdd(v)}
            className="flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-lg font-bold text-white hover:bg-emerald-700 active:scale-[0.99] disabled:bg-gray-200 disabled:text-gray-500">
            {added === v.id ? <><Check className="h-5 w-5" aria-hidden />Added</> : remaining <= 0 ? 'Sold out' : `Add to bill · ${remaining} left`}
          </button>;
        })() : (
          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">Select size</p>
            <div className="grid grid-cols-2 gap-2.5">
              {shown.map((v) => {
                const { abbr, full } = sizeOf(v);
                const remaining = left(v);
                const out = remaining <= 0;
                const flash = added === v.id;
                const inBill = inCart.byVariant?.[v.id] || 0;
                return (
                  <button key={v.id} type="button" disabled={disabled || out} onClick={() => onAdd(v)} aria-label={`${abbr}${full ? ` ${full}` : ''}, ${out ? 'sold out' : `${remaining} left`}`}
                    className={`relative flex min-h-[5.5rem] flex-col items-start justify-center rounded-2xl border-2 px-4 py-3 text-left transition active:scale-[0.98] disabled:cursor-not-allowed ${flash ? 'border-emerald-500 bg-emerald-50' : out ? 'border-gray-100 bg-gray-50 text-gray-400' : 'border-gray-200 bg-white hover:border-gray-900'}`}>
                    <span className={`text-2xl font-bold leading-none ${out ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{abbr}</span>
                    {full && <span className="mt-1 text-sm text-gray-500">{full}</span>}
                    <span className={`mt-1 text-xs font-semibold ${out ? 'text-red-500' : remaining <= 2 ? 'text-amber-700' : 'text-gray-500'}`}>{out ? 'Sold out' : `${remaining} left`}{shown.some((x) => Number(x.price) !== Number(v.price)) ? ` · ${formatCurrency(v.price)}` : ''}</span>
                    {flash ? <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white"><Check className="h-3 w-3" aria-hidden />Added</span>
                      : inBill > 0 && <span className="absolute right-3 top-3 rounded-full bg-gray-900 px-2 py-0.5 text-xs font-bold text-white">×{inBill}</span>}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-gray-400">Tap a size to add it to the bill. Tap again for one more.</p>
          </div>
        )}
      </div>
    </div>
  );
}
