# Swarm brief: storefront v2 (port `shop-v2/` into `apps/shop`)

Plan: `plan/20-storefront-v2-plan.md`. Decisions C101–C104 in `plan/10-decisions-log.md` (grep `| C10[1-4] `). Data contract: `plan/19-storefront-pages-api.md` (what the API has and doesn't have). Board (append-only): `plan/swarm/BOARD-shop-v2.md`.

**Goal of these contracts: no agent waits for another.** Every cross-agent seam (types, component props, events, CSS class names, strings files, file ownership) is fixed below and was stubbed by the lead in step L0 before any agent starts. Build against the contract, not against another agent's progress. If a contract is wrong or missing something, write it on the board, work around it locally (fallback, `TODO(v2-board#N)`), and keep going. Only the lead changes a contract.

## 0. Roster and run order

| Id | Model | Area | Test letter / Redis db | Dev port |
|---|---|---|---|---|
| L0 | lead (Opus) | contracts, stubs, tokens, primitives, icons, types, registry | – | – |
| V | Sonnet | backend B1–B4 | `v` / 9 | – |
| S | Sonnet | shell: layout, header, mega menu, drawer, search, bottom nav, footer | – | 3201 |
| C | Sonnet | shared components: card, price, countdown, skeleton, tabs, hscroll, reveal, toast, states | – | 3202 |
| H | Sonnet | home page | – | 3203 |
| P | Sonnet | product page | – | 3204 |
| L | Sonnet | listing family: category, search, categories, offers, wishlist, CMS page, 404/error | – | 3205 |
| K | Sonnet | cart, cart drawer, checkout, order success, invoice | – | 3206 |
| A | Sonnet | account, orders, returns, coupons wallet, affiliate, tracking, login/signup/reset | – | 3207 |
| Q | Haiku | verification screenshots (after all others) | – | – |

Max 4 agents at once (usage limit, playbook). **Batch 1: V, S, C, H. Batch 2: P, L, K, A**, each starting as soon as a slot frees. No batch-2 agent needs batch-1 output: the stubs compile and render. Q runs last (it verifies, so it must wait). Resume finished agents with SendMessage for fix rounds; don't respawn.

## 1. Common rules (all agents)

- No `git add/commit/push/stash/checkout/reset`. Lead commits. Never revert or reformat files you don't own. Never `pkill -f`. Never start/stop containers or the shared dev servers (:3100, :4000, :5173).
- **Ownership is exclusive** (§3). A file not listed under you is read-only. Need a change in someone else's file → board entry + local workaround. Exception: tests, see §1 "Tests".
- **Design source:** before building a page, open its boards in `shop-v2/` (`<Page>-390*.dc.html`, `<Page>-1280*.dc.html`; Home 1280 light = `Main.dc.html`), plus `Components-light.dc.html`, `States-*.dc.html`, `Motion.dc.html`, `Tokens.dc.html`. **The boards don't render on their own** (`support.js`, the Claude Design runtime, is not in the repo; lists are `{{…}}` templates filled by the `<script type="text/x-dc">` at the end of each file). Read the markup + the script's data/`renderVals()` to understand structure and states; read `shop-v2/bdc.css` for the styles. Match structure, spacing, type and states, not the demo data.
- **Stack:** Next.js 16 App Router, React 19, CSS Modules + `--bdc-*` tokens. No Tailwind, no component library, **no new dependencies** (lead-only `package.json`). Server components by default; `'use client'` only where state/effects are needed.
- **Styles:** global primitives from L0 (§4.2) are used by plain class name (`className="bdc-btn bdc-btn--primary"`). Everything component-specific goes into the component's own `.module.css`, ported from the matching `bdc.css` section (§4.3). Don't add global CSS. If a component you own imports a CSS module you don't own, move its rules into a new module named after your component.
- **Data:** only endpoints/fields in doc 19 and `packages/api-client/src/schema.ts`, plus the new ones in §5 (typed by hand in `lib/types.ts`, all optional so the UI works before V lands). Never invent fields. **No stars, ratings, review counts, rating filter or `sort=rating` anywhere** (no review data).
- **i18n:** every visible string in EN and BN. New strings go only into **your own v2 strings file** (§4.5). Prices via `formatPrice` (paisa), numbers via `formatNumber`/`localizeDigits` (BN digits on `/bn`). Layouts must survive Bangla (taller glyphs, 20–30 % longer).
- **Mobile first:** build 390 px first, then 768 and 1280+. Tap targets ≥ 44 px. Fixed aspect ratios (product 1:1, banner 16:6 desktop / 4:3 mobile): no layout shift.
- **Motion:** only via the shared helpers (§4.4) or CSS; everything off under `prefers-reduced-motion: reduce`. No autoplay video, no big blur layers.
- **A11y:** AA contrast both themes, visible focus rings (primitives have them), labelled buttons, `aria-live` for countdown end and cart updates only.
- **Keep working:** existing routes, SEO (`generateMetadata`, JSON-LD), ISR/`revalidate`, data fetching, `data-testid`s and accessible names used by e2e (`e2e/tests/*.spec.ts`: grep before renaming a label or test id; keep them or note the change on the board).
- **Tests:** shop unit tests are Vitest + Testing Library (`apps/shop/test`). You may edit an existing test file **only for components you own** (re-read the file right before editing; other agents may edit other `describe` blocks). Prefer new files `apps/shop/test/v2-<id>-*.test.tsx`. V uses its own DB (`bdc_test_v`, Redis db 9).
- **Self-check in a browser** (UI agents): run your own dev server on your port: `cd apps/shop && PORT=<port> pnpm exec next dev --turbopack -p <port>` (API :4000 must be up; if not, say so on the board and rely on tests). Screenshot your pages with Playwright at 390×844 and 1280×900, light + dark + `/bn`, `deviceScaleFactor: 1`, into the session scratchpad, and compare with the board markup. Stop your server when done (kill by PID, not `pkill -f`).
- **Before DONE:** `pnpm --filter @bdc/shop typecheck`, `pnpm --filter @bdc/shop test` (all of it: catches breaks you caused elsewhere), `pnpm biome check --write <your paths>`. V: `pnpm --filter @bdc/api typecheck`, focused API tests, biome. Post on the board: files touched, commands + results (honest: failing is fine if explained), contract gaps, `TODO(v2-board#N)`s left.

## 2. Board format (`plan/swarm/BOARD-shop-v2.md`, append-only)

```
### #<n> <ID> <TYPE> <yyyy-mm-dd hh:mm>
TYPE = START | NEED (contract change/missing) | FYI | BLOCKED | DONE
text…
```
Number = previous max + 1. Re-read the board before starting, before DONE, and whenever you hit a seam.

## 3. File ownership

Paths relative to `apps/shop/src` unless they start with `apps/` or `plan/`.

| Owner | Files |
|---|---|
| **Lead** | `apps/api/src/settings/registry.ts`, `packages/api-client/**` (`pnpm api:gen`), `apps/shop/package.json`, root configs, `lib/types.ts`, `lib/site.ts`, `lib/brands.ts`, `styles/v2/tokens.css`, `i18n/en.ts`, `i18n/bn.ts` (L0 wired every v2 strings file; nobody else edits these two), docs (`plan/**`, `docs/**`) |
| **V** | `apps/api/src/settings/settings.controller.ts` (SiteController only), `apps/api/src/settings/settings.dto.ts` (SiteStatusDto only), new `apps/api/src/settings/site-delivery.service.ts`, `apps/api/src/settings/settings.module.ts` (provider line), `apps/api/src/storefront/public.controller.ts` (brands route only), new `apps/api/src/storefront/brands.service.ts`, `apps/api/src/storefront/public.dto.ts` (Brand DTOs only), `apps/api/src/storefront/storefront.module.ts` (provider line), `apps/api/src/seed/demo-*.ts` + new `apps/api/src/seed/demo-v2.ts`, `apps/api/src/cli.ts` (seed-demo call only), new `apps/api/test/{site-v2,public-brands,seed-demo-v2}.test.ts`, delivery-zone write paths in `apps/api/src/delivery/**` only for the cache-bust call (§5.2) |
| **S** | `app/[lang]/layout.tsx`, `components/shell/**`, `features/home/CategoryMenu.*`, `features/browse/SearchBox.*`, `features/account/HeaderLinks.tsx`, `features/cart/CartCount.tsx`, `features/v2strings/shell.*`, new `features/shell/**` (drawer, mega menu, footer parts) |
| **C** | `components/{ProductCard,ProductGrid,Price,Img,Breadcrumb,States,Icon}.*`, `components/v2/**`, `styles/v2/primitives.css` (fixes only, after L0), `styles/base.css`, `features/account/WishlistHeart.*`, `features/promotions/{Countdown,FlashTag,CouponCard}.*`, `features/v2strings/card.*`, `test/components.test.tsx` |
| **H** | `app/[lang]/page.tsx`, `features/home/**` except `CategoryMenu.*`, `features/promotions/HomeFlashStrip.*`, `features/browse/RecentlyViewed.tsx`, `features/v2strings/home.*`, `test/home.test.tsx` |
| **P** | `app/[lang]/p/**`, `features/browse/{ProductView.tsx,Product.module.css,ShareRow.tsx,YouTubeLite.tsx,JsonLd.tsx,cart-actions.ts}`, `features/promotions/{FlashBox,CouponsSection}.*`, new `features/product/**`, `features/v2strings/product.*`, `test/product-extras.test.tsx` |
| **L** | `app/[lang]/{c,search,categories,offers,wishlist,pages,[...rest]}/**`, `app/[lang]/{error,not-found}.tsx`, `features/browse/**` not listed under S/P/H, `features/pages/**`, `features/promotions/{FlashSales,promotions.module.css}`, `features/account/WishlistGrid.tsx`, `features/v2strings/listing.*`, `test/{browse,browse-ui,pages,promotions}.test.ts*` |
| **K** | `app/[lang]/{cart,checkout,order}/**`, `features/cart/**` except `CartCount.tsx`, `features/checkout/**`, `features/promotions/{CartCoupons,DiscountList}.*` + `cartcoupons.module.css`, `features/returns/{InvoiceView,PrintButton}.tsx` + `invoice.module.css`, `features/v2strings/cart.*`, `test/{cart,checkout}.test.tsx` |
| **A** | `app/[lang]/{account,login,signup,reset,track}/**`, `features/account/**` except files listed under S/C/L, `features/orders/**`, `features/returns/**` except K's files, `features/affiliate/**`, `features/promotions/WalletList.*`, `features/v2strings/account.*`, `test/{account-forms,account-lib,affiliate,orders,returns}.test.ts*` |
| **Q** | screenshots + report in the scratchpad only; no source edits |

Existing feature strings files (`features/*/strings.{en,bn}.ts`) belong to the owner of that feature folder above (browse → L). Others don't edit them; put new words in your own v2 strings file.

## 4. Done by the lead in L0 (exists before any agent starts)

### 4.1 Tokens and fonts
- `styles/v2/tokens.css`: `bdc.css` §1, §1b, §1c verbatim, with selectors mapped to the shop's theme mechanism: `[data-mantine-color-scheme="dark"]` → `:root[data-theme="dark"]`, `lang="bn"` rules → `:root:lang(bn)`. All 121 `--bdc-*` variables. Imported in `layout.tsx` after the old `tokens.css` (old unprefixed tokens stay until cleanup, so unported code keeps working; new code uses only `--bdc-*`).
- Fonts via `next/font/google` in `layout.tsx` (self-hosted at build): Bricolage Grotesque, Inter, Hind Siliguri, Anek Bangla, exposed as `--font-bricolage`, `--font-inter`, `--font-hind`, `--font-anek`; `--bdc-font-display` / `--bdc-font-body` point at them (BN swaps the order). Poppins removed.
- Wherever a board says `data-mantine-color-scheme`, the shop uses `html[data-theme]` (set by the existing theme script/cookie `bdc_theme`). Don't add the Mantine attribute.

### 4.2 Global primitives (`styles/v2/primitives.css`, imported in layout)
Generated from `bdc.css` sections 2–8, 11, 12 (section basics + tint helpers only), 14, 21, 23, the primitive rules of 24, and 25–26 (script: same mapping as tokens). Class names exactly as in `bdc.css`; use them by name. Full list (grep the file for details):
- layout/util: `bdc-root` (on `<body>`), `bdc-wrap`, `bdc-main`, `bdc-desk` (≥ 1100 px only), `bdc-mob` (< 1100 px only), `bdc-tab-up` (≥ 768 px only), `bdc-phone-only`, `bdc-sr`, `bdc-ic` (+`--sm|--lg`, for inline SVG), `bdc-num`, `bdc-hscroll`, `bdc-more`, `bdc-sechead` (+`__title|__sub`), `bdc-tint-{indigo,teal,amber,rose,sky,lime,violet,slate}` (set `--t-bg|--t-bg2|--t-fg`)
- buttons: `bdc-btn` + `--primary|--accent|--sale|--ghost|--soft|--light|--on-deep|--lg|--sm|--block|--icon`; `bdc-ibtn` (+`__badge|__label`)
- forms: `bdc-input`, `bdc-select`, `bdc-field`, `bdc-label`, `bdc-hint`, `bdc-check`, `bdc-ingroup` (+`__pre`), `bdc-otp`, `bdc-switch`, `bdc-lang` (+`--deep`)
- chips etc.: `bdc-chip` (+`--coupon|--remove`, state `is-active`), `bdc-swatches`/`bdc-swatch`, `bdc-pills`/`bdc-pill`
- badges: `bdc-badge` + `--sale|--flash|--new|--pre|--up|--oos|--cod|--warn|--outline`; `bdc-live` (+`__dot`)
- price: `bdc-price` (+`--lg`, `__now|__was|__off|__save`)
- countdown: `bdc-cd` (+`--mini|--light`, `__unit|__num|__d|__sep|__lbl`; digit tick classes `is-tick-a|is-tick-b`)
- overlays: `bdc-overlay`, `bdc-drawer` (+`__head|__sec|__h|__prefs`), `bdc-sheet` (+`__grab|__head|__foot`), `bdc-tree` (+`__icon`)
- states: `bdc-skel` (+`--media|--line|--btn`), `bdc-crumbs`, `bdc-pager`, `bdc-empty` (+`__art|__t|__s`), `bdc-loadmore` (+`__count|__track`)
- motion: `bdc-reveal`, `bdc-reveal-kids` (CSS scroll-driven, progressive); keyframes `bdc-fade-up`, `bdc-shimmer`, `bdc-marquee`, `bdc-mesh`, `bdc-fill`, `bdc-ping`, `bdc-tick-a|b`, `bdc-bump-a|b`, `bdc-heart-pop`, `bdc-burst`, `bdc-morph`, `bdc-toast-in`, `bdc-grow`, `bdc-dots`, `bdc-condense`, `bdc-logo-shrink`. Reduced-motion block included.
C owns fixes to this file after L0; others report issues on the board.

### 4.3 Component sections left for agents to port into CSS Modules
`bdc.css` §9 announcement, §10 header/nav/mega → **S**; §13 product card (+list, compact), §20 toast → **C**; §12 hero, trust, rail, flash, stock bar, bento, tabs, §15 marquee, §16 promo split, §17 CTA → **H** (tabs/stock bar styles live in C's components; H only lays out); §18 footer, §19 bottom nav → **S**; §19 buy bar, §22 product page → **P**; second part listing, offers, CMS, states → **L**; cart, checkout, success → **K**; tracking timeline, account, auth → **A**. §27 (spec-sheet layout) is canvas-only: don't port.

### 4.4 Shared component stubs (`components/v2/**`, owner C; final props, placeholder implementation)
Import from `~/components/v2/<Name>`. Signatures are the contract; C fills the implementation and may add optional props but never removes or renames.

```ts
// Reveal.tsx (server component): applies `bdc-reveal` (or `bdc-reveal-kids` with stagger). v2 reveal is pure CSS
// (`animation-timeline: view()`, progressive enhancement, off under reduced motion): no JS, no `is-in` class.
export function Reveal(p: { as?: 'section' | 'div' | 'ul'; stagger?: boolean; className?: string; id?: string;
  'aria-label'?: string; 'aria-labelledby'?: string; children: ReactNode }): JSX.Element
// Skeleton.tsx (server-safe)
export function Skeleton(p: { w?: number | string; h?: number | string; r?: number | string; className?: string }): JSX.Element
export function CardSkeleton(p: { variant?: 'grid' | 'compact' }): JSX.Element
export function GridSkeleton(p: { count?: number; variant?: 'grid' | 'compact' }): JSX.Element   // default 8
// SectionHead.tsx (server-safe): bdc-sechead; link shows when href given
export function SectionHead(p: { title: string; id?: string; eyebrow?: string; href?: string; linkLabel?: string;
  extra?: ReactNode /* right side slot, e.g. countdown */ }): JSX.Element
// HScroll.tsx ('use client'): scroll-snap row, prev/next buttons ≥1024 px only, keyboard scrollable
export function HScroll(p: { ariaLabel: string; lang: Lang; children: ReactNode; className?: string;
  itemWidth?: 'card' | 'compact' | 'chip' | 'tile' }): JSX.Element
// Tabs.tsx ('use client'): role=tablist, arrow keys, sliding indicator; controlled
export function Tabs(p: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void;
  ariaLabel: string; className?: string }): JSX.Element
// Countdown.tsx ('use client'): ticking digits; calls onEnd once; BN digits on lang=bn; aria-live polite on end only
export function Countdown(p: { endsAt: string; lang: Lang; size?: 'sm' | 'lg'; live?: boolean /* pulsing LIVE dot */;
  onEnd?: () => void }): JSX.Element
// StockBar.tsx (server-safe): "X% claimed" bar for flash items; hides when total <= 0
export function StockBar(p: { remaining: number; total: number; lang: Lang; size?: 'sm' | 'md' }): JSX.Element
// toast.ts (client module) + Toaster.tsx ('use client', mounted once in layout by S; L0 already mounted it)
export type ToastInput = { message: string; tone?: 'ok' | 'info' | 'warn' | 'err';
  action?: { label: string; href: string }; ms?: number /* default 3500 */ };
export function toast(t: ToastInput): void            // dispatches window event 'bdc:toast' with ToastInput
export function Toaster(p: { lang: Lang }): JSX.Element
// TrustItems.tsx (server-safe): the 4 assurances (COD, delivery, returns, genuine) with icons; used by H (strip),
// P (assurance row), K (cart note), S (footer). Delivery line uses lib/site.ts deliverySummary when available.
export function TrustItems(p: { lang: Lang; site: SiteStatus | null; layout: 'strip' | 'row' | 'list' }): JSX.Element
// (the L0 stub already has the final EN/BN copy for the 4 items; C styles it, S/H/P/K only place it)
```

Existing components keep their current props; changes (owner C):
```ts
ProductCard(p: { product: ProductCard; lang: Lang; priority?: boolean; heart?: ReactNode; sizes?: string;
  variant?: 'grid' | 'compact' | 'list';                       // NEW, default 'grid'
  flash?: { remaining: number; qtyLimit: number } | null })    // NEW: shows StockBar + flash badge
// stars removed; shows "N sold" (soldCount > 0, formatCompact), badges new/pre-order/up-coming/oos, discount badge,
// hover zoom + lift, heart slot top-right. Still no add-to-cart (no variant id on cards).
ProductGrid(p: { products: ProductCard[]; lang: Lang; priorityCount?: number; variant?: 'grid' | 'list'; withHearts?: boolean })
Price(p: { lang: Lang; priceP: number; compareAtP: number | null; discountPct: number | null;
  size?: 'sm' | 'md' | 'lg';  showSave?: boolean })             // NEW optional props
EmptyState/ErrorState(p: Props & { lang: Lang; icon?: IconName })   // NEW optional icon
```
`WishlistHeart` keeps its props; C adds the burst animation.

### 4.5 Strings (wired by L0; each file owned by one agent)
`features/v2strings/{shell,card,home,product,listing,cart,account}.{en,bn}.ts`. Each `en` file exports e.g. `export const homeV2En = { _: '' }` and its `bn` twin `export const homeV2Bn: typeof homeV2En = { _: '' }`. `i18n/en.ts` / `bn.ts` expose them as `dict(lang).v2.home`, `.v2.shell`, `.v2.card`, `.v2.product`, `.v2.listing`, `.v2.cart`, `.v2.account`. Add keys freely to your own pair (bn must match the en shape or typecheck fails); delete the `_` key when you add the first real one.

### 4.6 Types (`lib/types.ts`, lead-owned; all new fields optional)
```ts
export type ShopContact = {
  hotline: string; email: string;
  whatsapp?: string;                              // digits incl. country code, e.g. '8801700000000'; '' or absent = hide
  address?: Localized;                            // { en, bn }; empty = hide
  social?: { facebook?: string; instagram?: string; youtube?: string; tiktok?: string };   // URLs; empty = hide
};
export type DeliveryZoneSummary = { id: string; nameEn: string; nameBn: string | null; chargeP: number;
  etaMinDays: number; etaMaxDays: number; freeAboveP: number | null; isDefault: boolean };
// SiteStatus changes:
//   announcement: { text: Localized; link: string | null; endsAt?: string | null } | null
//   contact?: ShopContact
//   delivery?: { zones: DeliveryZoneSummary[] }
export type BrandCard = { id: string; slug: string; nameEn: string; nameBn: string | null;
  logo: ImageSet | null; productCount: number };
```

### 4.7 Helpers (lead-owned, final)
```ts
// lib/site.ts
export function telHref(hotline: string): string                      // 'tel:+8809…'
export function whatsappHref(contact: ShopContact | undefined, text?: string): string | null   // wa.me link or null
export function hasWhatsapp(contact?: ShopContact): boolean
export function socialLinks(contact?: ShopContact): { key: 'facebook'|'instagram'|'youtube'|'tiktok'; href: string }[]
export function deliverySummary(site: SiteStatus | null): { minChargeP: number; maxChargeP: number;
  minDays: number; maxDays: number; freeAboveP: number | null; zones: DeliveryZoneSummary[] } | null  // null = show static copy
// lib/brands.ts
export async function getBrands(limit?: number): Promise<BrandCard[]>  // GET /v1/public/brands; [] on any error/404
```
Existing loaders to reuse (don't duplicate): `getSite()` (`lib/api.ts`, cached 30 s, call it from any server component), `getHome`, `getCategoryTree`, `getFeedPage` (`features/home/data.ts`), `fetchListing`, `fetchProduct`, `fetchSimilar`, `fetchCategoryTree` (`features/browse/api.ts`), `fetchFlashSales`, `fetchPublicCoupons` (`features/promotions/api.ts`), cart store (`features/cart/store.ts`), `addToCart` (`features/browse/cart-actions.ts`).

### 4.8 Icons
`components/Icon.tsx` (`<Icon name size? className? />`, `IconName`) now has the v2 set, taken from the boards' inline SVGs and the `g-*` category sprite:
- UI: `search`, `cart`, `heart`, `user`, `menu`, `close`, `home`, `grid`, `list`, `filter`, `tag`, `bolt`, `sparkle`, `bell`, `clock`, `check`, `plus`, `minus`, `share`, `link`, `copy`, `mail`, `location`, `package`, `return`, `truck`, `cod`, `shield`, `verified`, `warning`, `help`, `ruler`, `sun`, `moon`, `phone-call`, `whatsapp`, `facebook`, `instagram`, `youtube`, `tiktok`, `chevron-left|right|down`, `arrow-right`.
- category glyphs (sprite `g-*`): `smartphone` (= `g-phone`), `laptop`, `tv`, `shirt`, `saree`, `pot`, `kettle`, `iron`, `bulb`, `solar`, `inverter`, `headphones`, `watch`, `sofa`, `baby`, `bottle`, `beauty`, `apple`, `paw`.
- pre-v2 names kept for existing callers: `phone` (handset), `chevR`, `chevL`, `chevD`, `pkg`, `undo`, `info`. New code uses the v2 names.
No star icon on purpose (no ratings). Missing one → board NEED + inline SVG locally meanwhile.

### 4.9 Runtime seams (stubs exist; owners implement)
| Seam | Contract | Owner | Users |
|---|---|---|---|
| Cart added | `notifyCartAdded(d: { qty: number; title?: string })` in `features/cart/events.ts`: dispatches `window` event `bdc:cart-added` with that detail | K | P (after a successful `addToCart`) |
| Cart badge bounce | header listens to `bdc:cart-added`, adds `is-bump` to the cart badge | S | – |
| Cart drawer | `<CartDrawer lang />` in `features/cart/CartDrawer.tsx` (mounted in layout by L0); opens itself on `bdc:cart-added` at ≥ 768 px, and on `openCartDrawer()` (`features/cart/events.ts`, event `bdc:cart-drawer`); on < 768 px K shows `toast({message, action:{label:'View cart', href:'/cart'}})` instead | K | S (header cart button may call `openCartDrawer()` on desktop), P |
| Sticky bottom bars | a page with its own sticky bottom bar sets `document.body.dataset.bdcSticky = '1'` on mount and deletes it on unmount; S's BottomNav hides when `body[data-bdc-sticky]` is set | S (hide rule) | P (buy bar), K (checkout place bar, cart total bar) |
| Mobile menu | `openMenu()` / event `bdc:menu` in `features/shell/menu.ts` opens the drawer | S | BottomNav "Categories" tab (S), L's listing "All categories" link may call it |
| Toasts | `toast()` §4.4 | C | everyone |
| Recently viewed | existing `features/home/recent.ts` (localStorage); P keeps calling its `push` on product view | H | P |
| Wishlist | existing `features/account/wishlist-store.ts` + `WishlistHeart` | A (store), C (heart) | everyone |

### 4.10 Layout skeleton (L0 → S owns afterwards)
`layout.tsx` (after L0): `<body className="bdc-root">`, then skip link, `AnnouncementBar`, `UtilityBar`, `Header`, `<main id="main">`, `Footer`, `BottomNav`, `CartDrawer` (stub, K), `MobileMenu` (`features/shell/MobileMenu.tsx`, stub, S), `Toaster`, `ServiceWorkerRegister`, `RefCapture`. Shell components still have their old props; S changes them so every shell component receives `{ lang, site }`. Pages render inside `<main>` and own their own `bdc-wrap` containers.

## 5. Backend contracts (V builds; frontend already typed them, all optional)

### 5.1 B1 contact + announcement end (`GET /v1/public/site`)
- Lead (L0) changed `shop_contact` in `registry.ts`: `{ hotline, email, whatsapp: string.max(20).default(''), address: localizedText.default({en:'',bn:''}), social: { facebook, instagram, youtube, tiktok: url-or-empty .default('') }.default({}) }`. Old stored overrides (`{hotline,email}`) must still parse: V adds a test.
- V: `SiteStatusDto.contact` gains those fields; `announcement` gains `endsAt: string | null` (from the setting, only when shown).

### 5.2 B2 delivery summary (same endpoint)
- `delivery: { zones: DeliveryZoneSummary[] }` (§4.6): every delivery zone, `chargeP = baseChargeP`, sorted by `sort`, then `nameEn`. Empty array when no zones.
- `SiteDeliveryService.zones()` with an in-memory cache (60 s TTL) busted by the delivery admin write paths (one `invalidate()` call in each create/update/delete of a zone). Endpoint keeps `Cache-Control: public, max-age=30`.

### 5.3 B3 brands (`GET /v1/public/brands`)
- Query `limit` 1–48, default 24. Response `{ items: BrandCard[] }`: active brands with ≥ 1 product visible on the storefront (same visibility rule the listing uses: active, published, not archived), `productCount` = that count, `logo` = ImageSet via the existing storefront image helper (null when no logo). Order: `productCount desc, nameEn asc`. `Cache-Control: public, max-age=300`. Public, no auth, inside the storefront module (maintenance middleware already lets `/public` through as before).
- DTO class names unique (`PublicBrandCardDto`, `PublicBrandListDto`).

### 5.4 B4 demo content (dev only; `seed-demo`, refused in production as today)
- Upsert setting overrides: `shop_contact` (hotline `09600-000000`, email `help@shopname.test`, whatsapp `8801700000000`, address EN/BN sample, facebook + youtube URLs), `announcement_bar` (enabled, EN/BN "Winter Fest: extra 10% off with code WINTER10", `endsAt` = now + 7 days, link `/offers`), a coupon `WINTER10` if missing.
- One live flash sale (starts now − 1 h, ends now + 2 days) with 6 demo products, `qtyLimit` 20–50, some partly claimed. Idempotent: rerun replaces the demo flash sale by name.
- No carousel slides (they need image media; `seed-images` adds slides when storage is up). This deliberately exercises H's no-slides fallback.
- V runs `pnpm api:gen` at the end and checks `git diff packages/api-client` only shows the new fields.

## 6. Per-agent scope and acceptance

### V backend
Build §5. Tests: site returns new contact fields with defaults for an old stored override; `endsAt` present only while the bar shows; delivery zones sorted + cache busts after a zone update; brands visibility/count/order/limit/logo null; seed-demo idempotent (run twice → one flash sale, one WINTER10). Update nothing in `apps/shop`.

### S shell
Boards: header/footer of every page board; `Components-*` (header, drawer, bottom sheet), `Main.dc.html` top and bottom.
- AnnouncementBar: dismissible (localStorage key `bdc_ann_<hash of text>`), `Countdown size="sm"` when `endsAt` set, link.
- UtilityBar (desktop): hotline (`telHref`), WhatsApp (`whatsappHref`, hidden if none), track order, help (`/pages/faq`), language seg, theme switch.
- Header: logo, big search (S owns `SearchBox`: suggestions panel `bdc-suggest` with products/categories/brands from the existing suggest endpoint, "popular" chips only from static copy), wishlist/cart badges (`CartCount` bump on `bdc:cart-added`), account (HeaderLinks). Condenses after 64 px scroll (class toggle, no layout shift: reserve height). Mobile: search row under logo, menu button.
- Desktop nav row + mega menu from `getCategoryTree()` (category icons via `Img`, 4 levels max shown as columns), mobile drawer (`features/shell/menu.ts`): tree accordion + language/theme prefs + contact.
- Footer: brand blurb, CMS links from `GET /v1/public/pages` (existing call), customer care (track order, returns page, contact), contact block (hotline, WhatsApp, email, address), social icons (`socialLinks`), payment + courier logo row (static: COD, Steadfast, Pathao: simple SVG/text marks, no third-party trademark images), `TrustItems layout="list"`, language switch, copyright.
- BottomNav: Home, Categories (opens menu), Offers, Cart (badge), Account; hides on `body[data-bdc-sticky]`.
Acceptance: every page shows the new shell in light/dark/BN at 390 and 1280; no CLS from header condensing; keyboard reachable mega menu (Esc closes).

### C components
Build §4.4 implementations and the ProductCard/Price/States changes. Card states (board `Components-*`): default, sale, flash (badge + StockBar when `flash`), new, pre-order, up-coming, out of stock, skeleton, `compact` (recently viewed, suggestions), `list`. Heart burst (`bdc-pop`). `Img` keeps fixed 1:1 aspect and graceful placeholder (tinted glyph like the boards' `bdc-ph` when `image` is null). Toaster bottom-center on mobile, bottom-right on desktop, max 3. Write `test/v2-C-components.test.tsx` covering each component's props.
Acceptance: every other agent's pages render with real components after C lands, with no prop changes on their side.

### H home (`Main.dc.html`, `Home-390-*`, `Home-1280-dark`, `Home-390-bn`)
Sections in order: hero carousel (slides from `getHome`: progress bars, swipe, autoplay 6 s paused on hover/focus/hidden tab and under reduced motion; desktop side tiles = slides 2–3 when ≥ 3 slides) → TrustItems strip → category rail (`featuredCategories`, else top-level tree; icons) → flash block (`fetchFlashSales`: live first, else upcoming with "starts in"; Countdown lg + live dot, HScroll of cards with `flash` prop; hidden when none) → "Picked for you" tabs, 3 tabs from `GET /v1/public/products` (no on-sale filter exists and C102 adds none): **New arrivals** `sort=newest`, **Popular** `sort=popular`, **Under ৳1,000** `maxPrice=100000&sort=popular` (paisa; label BN `৳১,০০০-এর নিচে`); `limit` 12 (8 shown < 1024 px); tab data fetched on the server for the first tab, client-side on tab change with GridSkeleton → Top brands (`getBrands(12)`: logo tiles, text chip when `logo` null; links `/search?brand=<slug>`; hidden when []) → featured category bento tiles (category `image`/`banner`) → recently viewed (compact cards, hidden when empty) → "More to explore" feed (existing feed + load more, `feedRowEvery` rows kept) → CTA row: "Order on WhatsApp" (hidden without WhatsApp) + **"Create an account" CTA (C103)** replacing "Get deals first" (hidden when logged in; links `/signup`).
**Fallbacks:** no slides → gradient hero (board styles, CSS-only animated gradient) with static EN/BN headline + CTAs `/offers` and `/categories`; hero is still the LCP element. Every section hides cleanly when empty; the home must look complete on a fresh `seed-demo` DB.
Acceptance: Lighthouse mobile CLS < 0.05 on home; sections reveal once on scroll; works with JS off for content (only carousel/tabs/countdown need JS).

### P product (`Product-1280-light|dark`, `Product-390-light|dark|bn`)
Gallery (thumbs desktop, swipe + dots + counter mobile, hover zoom desktop, badges, variant-linked image switch kept), info (brand row → `/search?brand=`, title, **no stars**, `soldCount`, tags as chips → `/search?q=<tag>`), price card (`Price size="lg" showSave`), flash deal strip (FlashBox restyle: Countdown + StockBar + per-customer limit), variant swatches (colour) + pills (others), sold-out disabled, stock bar when available ≤ 5, qty stepper, Add to cart / Buy now (Add: button morphs to "Added ✓" then back; calls `notifyCartAdded`), product coupons (CouponsSection), delivery block (`deliverySummary`: up to 3 zones "name · ৳charge · min–max days", free-delivery line; static copy if null), assurance row (`TrustItems layout="row"` + real `warrantyEn/Bn`), accordions (Description, Specifications incl. dimensions, Warranty; first open), share row, YouTube lite, similar products HScroll, recently viewed push, pre-order expected date, **sticky buy bar on < 768 px** (price + Add + Buy; sets `data-bdc-sticky`). JSON-LD unchanged (no rating fields).
Acceptance: buy bar never covers content (page bottom padding), works in BN, add-to-cart errors still shown (stock short, flash limit 409).

### L listing family (`Listing-*`, `Offers-*`, `Page-*`, `States-*`)
Category page: banner header (category `banner` image if present, else gradient title band), subcategory rail with icons (HScroll chips), filter sidebar ≥ 1024 px / bottom sheet < 1024 px (`FilterSheet` restyle, `bdc-sheet`), active filter chips with clear-all, result count, sort (**remove rating sort and rating filter**), grid/list toggle (ProductGrid `variant`), skeleton while navigating (`loading.tsx` with GridSkeleton), empty state, pagination/load more as today. Search: same layout, query header, no-results state with category suggestions. `/categories`: tile grid by top level with icons. `/offers`: flash sales + public coupons (CouponCard) per board. `/wishlist` restyle. CMS page template (`Page-*`). 404 + error pages (States board).
Acceptance: filters/sort/URL params behave exactly as before (existing browse tests green).

### K cart + checkout (`Cart-*`, `CartDrawer-*`, `Checkout-*`, `Success-*`)
`features/cart/events.ts` + `CartDrawer.tsx` (§4.9) real implementation: slide-in drawer (lines, qty, remove, subtotal, coupon hint, "View cart" / "Checkout"), focus trap, Esc. Cart page restyle: lines, coupon box + suggestions, summary, TrustItems note, delivery note from `deliverySummary` ("Delivery from ৳X, calculated at checkout"), sticky total bar on mobile. Checkout: numbered calm sections (contact & OTP → address → delivery → payment COD → review), free-delivery progress from `freeDeliveryRemainingP` (checkout only), sticky place-order bar on mobile (`data-bdc-sticky`). Success page + invoice restyle (print still works: `.bdc-light`-style forced light for print).
Acceptance: checkout flow unchanged (existing cart/checkout tests + e2e checkout spec green).

### A account + auth + tracking (`Account-*`, `Orders-*`, `OrderDetail-*`, `Tracking-*`, `Auth-*`)
Account dashboard cards (orders, returns, coupons, referral earnings if affiliate), orders list, order detail (item images, zone name, courier, timeline), tracking page (stepper with courier name + tracking link, cancel flow kept), returns/addresses/coupons wallet/affiliate restyle, login/signup/reset split layout (desktop) single column (mobile), OTP boxes with auto-advance + paste (respect `customerOtpRequired`).
Acceptance: auth/OTP/cancel/return flows unchanged (existing tests + e2e green).

### Q verify (Haiku, after all DONE)
Fresh data: `seed-demo` (+ `seed-images` if image storage is up, else note "no photos"). Screenshots of every route at 390 and 1280, light, dark, `/bn` (390 only for BN), `deviceScaleFactor: 2`, into the scratchpad `shots-v2/`; a markdown report listing per page: visual mismatches vs the board markup, broken layouts, overflow, contrast problems, missing BN strings (English on `/bn`), console errors. No source edits. Lead routes fixes to owners via SendMessage, then re-rates (done = average ≥ 8, nothing below 7).

## 7. Lead after each batch
`pnpm api:gen` (if V changed DTOs), typecheck api/admin/shop/portal, all tests, `pnpm biome ci .`, `cd e2e && pnpm test:e2e`, commit per agent area, push, `gh run list`. Update doc 19 (new fields), dev manual settings table (`shop_contact`), CLAUDE.md resume state.
