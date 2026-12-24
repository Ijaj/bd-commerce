# Storefront v2: implementation plan

Source designs: `shop-v2/` (Claude Design export, commit de1932a). Rules: doc 18 (frontend only), doc 19 (data per page). Decisions C101–C103.

**Branch:** `ccr-1a5736ed-woygcp`. `main` keeps the current (v1) design untouched; v2 merges only after the owner approves it in a browser. To get v1 back at any point: `git checkout main`.

## Architecture (C101: own component kit, MUI-style without a library)

- **Theme** = `apps/shop/src/styles/tokens.css`: every `--bdc-*` token from `shop-v2/bdc.css` §1 (light), §1b (dark, keyed to the shop's `:root[data-theme="dark"]`, not `data-mantine-color-scheme`), §1c (Bangla, `:root:lang(bn)` / `html[lang="bn"]`). Fonts via `next/font/google`: Bricolage Grotesque (display), Inter (text), Hind Siliguri + Anek Bangla (BN).
- **Base** = `styles/base.css`: §2 base, §23 reveal, §25 keyframes, §26 reduced motion, helpers `.desk/.mob/.phone-only/.sr`, `.wrap`.
- **Kit** = `apps/shop/src/components/ui/*`: one React component + one `*.module.css` per bdc.css block. Pages use components (`<Button variant="primary" size="lg">`), never bdc classes, and only write layout CSS.
- **Feature CSS**: page-specific blocks (header, hero, bento, flash, footer, product page, §29 second pass) are ported into the owning feature's `*.module.css`, using tokens only.
- Breakpoints: canvas `@container shop (min-width: 768px | 1100px)` → `@media` with the same widths.
- Design slices for agents (main content of each page, shell removed): `plan/swarm/shop-v2-slices/*.html` (regenerate with `node plan/swarm/shop-v2-slices/slice.mjs`). 390 and 1280 boards share the same markup; BN boards show Bangla text.

## Waves (Sonnet agents, max 3 at once; lead specs, verifies, commits)

| Wave | Agent | Scope |
|---|---|---|
| 1 | K kit | tokens, fonts, base, `components/ui/*`, rewrite `components/{ProductCard,Price,States,Breadcrumb,Img}` onto the kit |
| 2 | S shell | announcement, utility bar, header (condense, search + suggestions, mega menu, mobile drawer), footer, bottom nav, toggles |
| 2 | H home | hero carousel (progress bars, side tiles from slides 2–3), trust strip, category rail, flash block, bento featured categories, tabbed rails (`/public/products?sort=`), recently viewed, feed + load more, help CTA |
| 2 | P product + listing | product page (gallery, variants, stock hint, info blocks, tabs/accordion, buy bar, similar, share), `/categories`, `/c/*`, `/search` (filters sidebar / bottom sheet, chips, sort, toolbar, empty) |
| 3 | C cart + checkout | cart drawer (new, from header cart), cart page, coupons, checkout, success (check + confetti once) |
| 3 | A account + orders | account dashboard, orders, order detail, tracking timeline, returns, coupons wallet, affiliate, addresses |
| 3 | X auth + content | login/signup/reset (+ OTP boxes), offers page, CMS page, wishlist, 404/error/empty states, toasts |
| 4 | browser check | Sonnet/Haiku agent: every page light/dark, 390/1280, EN/BN; fix list |

After each wave the lead runs: shop typecheck, shop tests, `pnpm biome ci .`, `next build`, then commits per area and pushes.

## Later (needs backend; hidden in v2, per C103)

- Ratings/reviews (stars, counts, ★ filter, rating sort).
- Card hover second image; quick add-to-cart on cards (cards have one image, no variant id).
- Brand logo marquee/wall (no brand logos/pages).
- Payment/courier logo images (no asset source; text labels only).
- Per-area delivery estimate on product/listing (only checkout quote has ETA).
- Newsletter signup.
- Return window / delivery fee figures in static copy: wording kept generic until store policy settings exist.
