# Swarm brief: storefront v2 (all agents read this first)

You are porting the new storefront design into `apps/shop` (Next.js 16 App Router, React 19, plain CSS Modules + CSS variables). Plan: `plan/20-storefront-v2-plan.md`. Decisions C101–C103 in `plan/10-decisions-log.md`.

## Read (only these; token budget matters)
1. This brief + `plan/swarm/BOARD-shop-v2.md` (append-only message board).
2. Your design slice(s) in `plan/swarm/shop-v2-slices/` (the page's `<main>` markup + page-only extras; 390 and 1280 are the same markup, BN files show Bangla text). `shell.html` = header/footer/nav markup; `components.html` = component sheet.
3. The matching blocks of `shop-v2/bdc.css` (use `grep -n` for `---------- N.` headings and `.bdc-<name>`; read only your ranges). §27 is canvas-only: never port.
4. `shop-v2/Motion.dc.html` notes are summarised below; no need to open it.
5. `plan/19-storefront-pages-api.md`: only the section for your pages (data you may use).
6. The existing code you are replacing.

## Hard rules
- **Frontend only.** No API, schema, settings or package changes. Use only data that already reaches the page (doc 19). Anything needing backend: hide it and add it to the board under "LATER". Never show sample data from the design (ratings, review counts, fake "sold"/stock %, WINTER10 copy, brand names). Square-bracket placeholders: hotline/email from `site.contact` (hide when null); delivery copy static ("Inside Dhaka 1–2 days, outside 2–5 days"); fee/threshold/return-window: generic wording without numbers.
- **No new dependencies.** No Tailwind, no UI library, no animation library. Motion = CSS (+ tiny IntersectionObserver / state if needed).
- **Use the kit.** After wave 1, pages import from `~/components/ui` (see its `index.ts`). Do not copy `.bdc-btn` etc. into feature CSS; if the kit lacks something, add a note on the board (wave 2+) and build it locally in your feature, the lead may promote it.
- **CSS:** tokens only (`var(--bdc-*)`), no hard-coded colours/sizes except 0/1px/100%. Class names in modules drop the `bdc-` prefix and block: `.bdc-card__media` → `.media` in `ProductCard.module.css`; states `is-on`/`is-oos` become module classes (`s.isOn`) toggled with a tiny `cx()` from `~/components/ui/cx`. `@container shop (min-width: X)` → `@media (min-width: X)`. Dark theme is `:root[data-theme="dark"]` (the shop's existing toggle), never `data-mantine-color-scheme`.
- **Motion:** every animation off/instant under `@media (prefers-reduced-motion: reduce)`. Scroll reveal via `animation-timeline: view()` inside `@supports`, else content just shows. Glass (`backdrop-filter`) only on header, bottom nav, buy bar, small chips.
- **i18n:** every visible string via the feature's `strings.en.ts`/`strings.bn.ts` or `~/i18n` (`en.ts`/`bn.ts`); add BN text for every new key (mark new BN keys with a `// BN-REVIEW` comment). Prices via `formatPrice` (`@bdc/i18n`) / existing `~/components/Price`, Bangla digits on BN.
- **Accessibility:** tap targets ≥ 44px, visible focus (`:focus-visible` ring token), labels on icon buttons, AA contrast (tokens already pass).
- **Keep behaviour.** Do not change data fetching, routes, cookies, cart/checkout logic, SEO/JSON-LD, ISR. Restyle and restructure markup only, plus new pure-UI interactions the design shows (drawer, sheet, tabs, stepper morph, heart burst, countdown digits).
- **Tests:** keep `apps/shop/test/*` green. Update selectors/text when markup changes; never delete a test that checks behaviour. Add tests for new interactive components. Baseline: 179/180 pass; `pages.test.tsx > footer pages > shows no page links when the API call fails` already failed before v2 (agent S owns fixing it).
- **Files you own:** only those listed for you below. Need a change elsewhere: write it on the board, the owner or lead does it.
- **Never** commit, push, change git branches, run `pkill -f`, start/stop docker or the dev stack, or edit `apps/api`, `packages/*`, `plan/**` (except appending to the board).
- Delete old CSS modules/classes you replaced (no dead CSS). Keep files under ~300 lines; split components.

## Verify before you report done
```
cd /home/user/bd-commerce/apps/shop && pnpm typecheck && pnpm test
cd /home/user/bd-commerce && pnpm biome check apps/shop
```
Report: files changed, what from the design you skipped and why, LATER items, board notes. Short.

## Motion spec (from Motion.dc.html)
Scroll reveal: view() timeline, first 40% of entry, children staggered 4%. Card hover lift 320ms ease-out (reduced: shadow only). Add → stepper morph 320ms scaleX .7→1 spring. Cart badge bounce 520ms scale 1→1.45→1 on count change. Heart pop 520ms + 6-dot burst 560ms. Countdown digit 320ms slide-down+fade, alternate `tickA`/`tickB` classes to restart the keyframe; one 1s interval per timer. LIVE dot 1.6s ping loop. Hero: autoplay 6s, translateX(-i×100%), progress bar fill 6000ms linear, pause on hover/focus/reduced motion, first slide image is LCP (eager + fetchPriority high). Hero/flash mesh 18–22s drift on a pseudo-element. Skeleton shimmer 1.4s. Stock bar shine 2.2s. Header condense scroll 0→120px (scroll-driven, `@supports`). Drawer 320ms translateX; bottom sheet 520ms translateY. Tab indicator 320ms. Chips 120–200ms, swatch hover scale 1.06. Toast 320ms rise, auto-hide 2.6s. Success check draw 600ms + confetti 1.2s, once.

## Easings/durations/tokens
All in `tokens.css` (`--bdc-dur-*`, `--bdc-ease-*`): use those names, never raw ms.

---

## Wave 1: agent K (kit)
Owns: `apps/shop/src/styles/**`, `apps/shop/src/components/ui/**` (new), `apps/shop/src/components/{ProductCard,Price,States,Breadcrumb,Img,ProductGrid}.*`, `apps/shop/src/app/[lang]/layout.tsx` (fonts + CSS imports + theme-color only), `apps/shop/test/components.test.tsx`, new `apps/shop/test/ui-kit.test.tsx`.

1. `styles/tokens.css`: replace with bdc.css §1, §1b (selector `:root[data-theme="dark"]`, keep `color-scheme: dark`), §1c (`:root:lang(bn)`). Font variables from next/font: `--bdc-font-display`, `--bdc-font-text`, BN fonts in §1c. **Old tokens** (`--s1..`, `--r-lg`, `--surface-2`, `--primary`, …) are used by every feature module: keep an "aliases" block at the end mapping each old name to the nearest new token so unported pages keep working until waves 2–3 (grep all `var(--` in `apps/shop/src` to find them). Mark it `/* v1 aliases: remove after wave 3 */`.
2. `styles/base.css`: §2, §23, §25, §26, helpers (`.desk`, `.mob`, `.phone-only`, `.sr`, `.wrap`, `.cq` not needed), plus whatever global the old base.css provides that pages still rely on (check before deleting).
3. `layout.tsx`: next/font/google `Bricolage_Grotesque` (opsz axis, 500–800), `Inter` (400–700), `Hind_Siliguri` (400–700), `Anek_Bangla` (500–800); theme-color from new tokens. Nothing else in the layout (agent S restructures the shell).
4. Kit `components/ui/` with `index.ts` exports, `cx.ts`, `Icon.tsx` (move/merge `components/Icon.tsx` glyphs + the design's icon paths you need; keep the old export path working):
   Button (§3: variants primary/accent/ghost/outline/soft/sale + sizes + block + icon slots + loading, renders `<a>` when `href`, Next `Link` for internal), IconButton (+ badge with bounce on change), Input/TextField/Select/Textarea/InputGroup/Radio/RadioCard/Checkbox/Switch (§4), Chip/Swatch/Pill (§5), Badge (§6), Price (§7; reuse current Price logic), Countdown (§8, tick digits, LIVE dot), Drawer/Overlay/BottomSheet (§11, focus trap + Esc + body scroll lock, side left/right), SectionHead + Rail (horizontal scroller with arrows on desktop) (§12 sechead/rail only), Tabs/Segmented with sliding indicator, QtyStepper (`bdc-step`) and AddButton morph (`bdc-add`), Heart (§ heart burst), Skeleton (§14), Toast + `useToast` provider (§20), Breadcrumb/Pagination/EmptyState (§21), Accordion (`bdc-acc`), Reveal wrapper (§23), Stat/ CardBox / PageHead from §29 top.
5. Rewrite `components/ProductCard.tsx` (§13: media 1:1 + hover zoom, badges discount/flash/new/pre-order/upcoming, heart pop via existing `WishlistHeart` logic, "N sold" only from real `soldCount > 0`, OOS state, flash claimed bar only when the card has flash qty data) and `ProductGrid`, `States` (skeleton/empty/error), `Breadcrumb`, `Price` onto the kit. Same props as today.
6. Test: a kit test file covering Button href/disabled, Drawer Esc close, Tabs keyboard, QtyStepper bounds, Countdown formatting, Toast auto-hide (fake timers).
Do not touch pages/features beyond what's listed; they still render with the alias tokens.

## Wave 2 (after K; S, H, P run in parallel)
Shared: `src/i18n/{en,bn}.ts` is owned by S; H and P put strings in their feature `strings.*.ts` (create one if missing) or ask S on the board.

**S shell.** Slices: `shell.html` (+ `components.html` header/footer parts). bdc.css §9, §10, §11 (drawer usage), §18, §19 (bottom nav only). Owns: `src/components/shell/**`, `src/app/[lang]/layout.tsx` (body/shell structure; keep THEME_SCRIPT, Maintenance, RefCapture, SW register, site fetch), `src/features/browse/SearchBox.*`, `src/features/home/CategoryMenu.*` (becomes the desktop mega menu + mobile drawer category tree), `src/features/cart/CartCount.tsx`, `src/features/account/HeaderLinks.tsx`, `src/i18n/**`, `test/pages.test.tsx` (fix the baseline footer failure), shell parts of other tests. Header: utility bar (desktop), main row (menu btn mobile, logo, search with suggestions from the existing suggest API, wishlist/cart/account icon buttons with badges), nav row with "All categories" mega menu from the category tree + top category links + Offers + Flash sale link (LIVE dot only when a flash sale is live, if the layout already has that data; otherwise plain link), condense on scroll. Mobile: search row, drawer (lang + theme prefs, category tree, links). Footer: CMS pages, contact from site, trust/payment area as text, lang switch. Bottom nav: 5 tabs, cart badge. Leave a `data-cart-drawer-trigger` hook comment for agent C (wave 3) on the cart button; it stays a link to /cart for now.

**H home.** Slices: `Home.html`, `HomeBn.html`. bdc.css §12 (hero, trust, category rail, flash, bento, tiles, tabs rails), §15–17 only if used with real data (marquee: LATER), §24 for home. Owns: `src/features/home/**` except CategoryMenu, `src/features/promotions/{HomeFlashStrip,FlashTag,FlashBox}.*` + their CSS in `promotions.module.css` (move home-only rules into a new `features/home/*.module.css`; tell X on the board what remains), `src/app/[lang]/page.tsx`, `test/home.test.tsx`. Tabbed rails use `GET /v1/public/products?sort=newest|popular` (check doc 19 + `features/browse/api.ts` for an existing helper; you may add a fetch helper in `features/home/data.ts`). Keep the feed/load more, recently viewed, special rows, `feedRowEvery`.

**P product + listing.** Slices: `Product.html`, `ProductBn.html`, `Listing.html`. bdc.css §22, §29 "listing" block, §5 chips usage, §11 sheet usage. Owns: `src/features/browse/**` except SearchBox, `src/app/[lang]/{p,c,search,categories}/**`, `test/{browse,browse-ui,product-extras}.test.*`. Product: gallery (thumbs, hover zoom desktop, swipe mobile), title/brand link to `/search?brand=`, price block, variant swatches/pills (sold-out disabled), "Only N left" from `available`, add → stepper morph + badge bounce (cart count update path stays as today), assurance blocks (static COD/delivery/returns copy + real warranty), tabs/accordion for description/specs/warranty, share row, similar products rail, sticky buy bar on phones. Listing: page head (category banner/icon if present), filter sidebar desktop / bottom sheet mobile, active chips, result count, sort, grid/list toggle (list = CSS only), empty state, pagination. `/categories`: tree tiles.

## Wave 3 (after wave 2; C, A, X in parallel)
**C cart + checkout.** Slices `Cart.html`, `CartDrawer.html`, `Checkout.html`, `Success.html`. Owns `src/features/{cart,checkout}/**` (except CartCount), `src/features/promotions/{CartCoupons,CouponCard,CouponsSection,DiscountList}.*` + `cartcoupons.module.css`, `src/app/[lang]/{cart,checkout}/**`, `test/{cart,checkout}.test.tsx`. New cart drawer opened from the header cart button (coordinate on the board with the lead: lead wires the Header trigger).
**A account + orders.** Slices `Account.html`, `Orders.html`, `OrderDetail.html`, `Tracking.html`. Owns `src/features/{orders,returns,affiliate}/**`, `src/features/account/{ProfileForm,PasswordForm,LogoutButton,Field}.tsx` + `account.module.css`, `src/features/promotions/WalletList.*`, `src/app/[lang]/{account,order,track}/**`, `test/{orders,returns,affiliate,account-lib}.test.*`. Invoice print page: keep print layout, tokens only.
**X auth + content.** Slices `Auth.html`, `Offers.html`, `Page.html`, `States.html`. Owns `src/features/account/{LoginForm,SignupForm,ResetForm,ResendRow,WishlistGrid}.tsx`, `src/features/pages/**`, `src/features/promotions/{FlashSales,Countdown}.*` + rest of `promotions.module.css`, `src/app/[lang]/{login,signup,reset,offers,pages,wishlist,[...rest]}/**`, `error.tsx`, `not-found.tsx`, `test/{account-forms,promotions,pages}.test.*` (pages test after S is done).
