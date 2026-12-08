# Storefront templates and the staff workspace theme

Last reviewed: 2026-12-07.

## Storefront templates

The public site (`app/(store)`, `app/store`, the 404 page) renders through one
set of components in `components/storefront/`. A template changes only
presentation: tokens and a few `data-*` switches on the `.sf` root element. It
never changes data, prices, stock or checkout. Every template uses the same
canonical APIs and domain services.

| Template | id | Header | Hero | Product card |
| --- | --- | --- | --- | --- |
| Modern Fashion | `modern` | search-first | carousel | compact |
| Premium Fashion | `premium` | split, bold type | editorial | editorial |
| Luxury Minimalist | `luxe` | centred wordmark | full-bleed photo | minimal |
| Everyday Fashion | `everyday` | classic | split | clean |

- **Definitions:** `lib/storefront-templates.js`. This file is pure and safe to import on the client. It holds the templates, fonts, homepage section types, defaults, `normalizeTheme`, `validateThemeInput`, the legacy mapping and contrast helpers.
- **Storage:** `lib/storefront-theme.js`. Two JSON rows in `site_content`:
  - `storefront.theme.published`: what shoppers see.
  - `storefront.theme.draft`: work in progress.

  No migration is needed, because the table already exists on both databases.
- **Styles:** `components/storefront/storefront.css`. All rules are scoped under `.sf`. Template differences are `.sf[data-template=…]`, `[data-header]`, `[data-hero]` and `[data-card]` rules over the `--sf-*` tokens.
- **Homepage:** `components/storefront/store-home.jsx`.
  - Renders the visible sections in the owner's order.
  - Every section reads live data: categories, best sellers from completed sales, newest products, or the owner's own wording.
  - There is no placeholder product data. With no banners set, the hero is built from category photos.

### Theme shape

```text
{ version, template, colors{accent, ink, background, surface}, fonts{heading, body},
  logo, announcement{text, href}, hero{slides[≤5]}, promo{title, text, cta_label, cta_href},
  sections[{id, visible, title}] }
```

Images must be uploads (`/uploads/…`, `/api/media/…`), shipped assets (`/storefront/…`) or `https://` links. Links must be site-relative or `https://`. Bad stored data is repaired by `normalizeTheme`, so it never breaks the page. Button text colour is chosen automatically for contrast.

### Editing flow (`/admin/website`, `cms.manage`)

1. **Templates:** use a template, or preview one without applying it. Switching keeps the logo, banners, announcement and promotion.
2. **Brand, Homepage and Banners:** edits autosave to the draft.
3. **Preview:** `/website-preview?source=draft|published&template=…&page=home|category` renders the saved draft at desktop, tablet or phone width. The page is staff-only, returns 404 to everyone else, and is the only route that may be framed (`middleware.js`).
4. **Publish:** copies the draft to published and deletes the draft. **Discard** drops the draft. **Restore defaults** writes the template defaults into the draft only.
5. **Wording:** the shop's text in `site_content`. It is shared by all templates and saves live immediately.

API: `GET|PUT|POST /api/admin/storefront-theme` (`POST` actions are `publish`, `discard` and `restore`).

### Upgrading from the old settings

Shops that still have the retired `appearance.*` rows read a theme translated by `themeFromLegacy`:

| Old layout | New template |
| --- | --- |
| original, clean | everyday |
| quick, showcase | modern |
| gallery | premium |
| editorial | luxe |

Palette accents and a custom hero image carry over. The editor shows a notice. The first publish deletes the old rows.

## Staff workspace theme

- **Tokens:** `app/globals.css` ("Staff workspace theme") is scoped with `html:has(.erp-app)`. It sets neutral greys, an indigo accent for focus and the active page, near-black primary actions and the Inter font.
- **Dark mode:**
  - The header toggle in `components/erp/app-shell.jsx` stores `localStorage.theme`.
  - The root layout applies `.dark` before paint, and only on `/admin` and `/cashier` routes.
  - `html.dark:has(.erp-app)` remaps Tailwind's palette variables:
    - greys are inverted
    - tinted 50–200 shades are swapped with 800–950
    - `-600`/`-700` text is lightened
  - Existing pages therefore follow without per-page `dark:` classes.
- **Sidebar:** monochrome rows (`.erp-nav-item`, `.erp-nav-group`). It collapses to an icon rail. Navigation and permission logic are unchanged.
