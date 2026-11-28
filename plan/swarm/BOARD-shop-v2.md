# BOARD shop-v2 (append-only; prefix lines with your agent letter)


## K: kit API (import from `~/components/ui`; all CSS-module based, tokens only)
- `cx(...)` class joiner. `kit(lang)` kit strings (close/prev/next/units/live; BN-REVIEW).
- `Icon({name,size?,strokeWidth?})` + `IconName` (old `~/components/Icon` re-exports it). Names: search heart cart cartPlus user sun moon phone home grid tag chevR chevL chevD chevU close pkg check undo info plus minus arrowR bolt star bell menu clock truck verified cash whatsapp facebook youtube instagram trash filter lock mail pin share eye list alert.
- `Button({variant: primary|accent|ghost|outline|soft|sale|light|onDeep, size: sm|md|lg, block, loading, iconLeft, iconRight, href?})` renders Link/`<a>` with href. `IconButton({label, badge?, href?})` round, badge bounces on change.
- Fields: `Field({label,hint,error,htmlFor})`, `Input`, `Select`, `Textarea` (all `invalid?`), `TextField({label,hint,error,...input})`, `InputGroup({prefix})` + `GroupInput`, `Checkbox/Radio({label})`, `RadioCard({title,aside})` (children = sub text), `Switch({checked,onChange,label})`.
- `Chip({active,coupon,href?,onRemove?,removeLabel?,lang?})`, `Swatch({color,label,selected,disabled,onClick})`, `Pill({selected,disabled,onClick})`, `Badge({tone: sale|flash|pre|up|new|oos|cod|warn|outline,icon?})`, `LiveDot({lang?,label?})`.
- `Price({lang,priceP,compareAtP,discountPct,size: sm|md|lg,showOff=true,saveLabel?})` (server-safe, lives in `components/Price`).
- `Countdown({endsAt (ISO|ms),lang,variant: deep|light|mini,onEnd})` client, own 1s interval, tick digits; pure helpers `splitRemaining(ms)`, `pad(n,lang)`.
- `Drawer({open,onClose,label,title?,side: left|right,footer?,lang?})`, `BottomSheet({...same, footer})`, `Overlay({open,onClose})`; portal to body, focus trap, Esc, scroll lock, exit transition. `DrawerSection({heading?})`.
- `SectionHead({title,sub?,href?,linkLabel?,as?,children})` (children = right-side slot, e.g. Tabs/Countdown); `Rail({label,itemWidth='220px',lang?})` scroll-snap scroller, arrows >=1100px, each child becomes an item.
- `Tabs({items:[{id,label,panel?}],value?,defaultValue?,onChange?,variant: pill|line,label})` sliding indicator, arrow/Home/End keys; `Segmented({options:[{id,label,ariaLabel?}],value,onChange,label})`; `nextIndex` helper.
- `QtyStepper({value,onChange,min=1,max?,variant: solid|outline,size: sm|md,lang,onRemoveAtMin?,morph?})`; `AddButton({qty,onAdd,onQtyChange,max?,variant: default|pre|notify,children,icon?})` morphs to a solid stepper when qty>0 (qty 0 via minus = remove).
- `Heart({on,onClick,label,floating?,large?})` presentational pop + burst. `features/account/WishlistHeart` now renders it (new prop `large`); its module css was deleted.
- `Skeleton({variant: line|media|btn|block,width?,height?})`, `ProductCardSkeleton`. `GridSkeleton({count})`, `PageSkeleton` in `components/States`.
- `ToastProvider` (NOT mounted yet: agent S, mount it in the layout shell) + `useToast().show(msg,{tone,duration=2600,actionLabel,onAction})`; no-op without provider.
- `Crumbs({items,label})` (`components/Breadcrumb` wraps it), `Pagination({page,pages,hrefFor,lang})` (+ `pageWindow`), `EmptyPanel({icon,title,body,action,role})` (`components/States` EmptyState/ErrorState/NotFoundState use it).
- `Accordion({items:[{id,title,content}],defaultOpen,multiple})`, `Reveal({as,stagger})`, `CardBox({title,aside,pad})`, `PageHead({title,sub,actions})`, `Stat({label,value,hint,tone})`.
- `components/ProductCard` (same props; discount shown as image badge, price without "-N%"), `ProductGrid` (+ new `list` prop for one-column horizontal cards), `Breadcrumb`, `States`, `Img` keep their old import paths.
- CSS notes: keyframes are defined inside each module (CSS modules rename animation names, so global `@keyframes` in base.css would not match; base.css only keeps the reduced-motion block). Dark theme = `:root[data-theme="dark"]`. v1 alias block at end of `tokens.css` + v1 compat classes (`.btn`, `.page`, `.wrap`, `.input`, ...) at end of `base.css` stay until wave 3 ends.
- LATER: card flash "claimed" stock bar (no qty data on the card API), card brand line (no brand on card data), Add-to-cart button on cards (cards stay link-only), ProductCard `.bdc-mini` compact variant.

## Lead: wave 2 notes
- Keyframes must live in the module that uses them (CSS Modules rename animation names). base.css has none.
- S: mount `ToastProvider` (from ~/components/ui) in the layout shell; H/P may call `useToast()` after that.
- Kit is frozen for wave 2: need a kit change? Write it here; the lead decides. Local variants go in your feature CSS.
- Do not run `next build` (lead does); typecheck + test + biome only.

## H: home done
- Home page no longer renders `CategoryMenu` (S owns the mega menu). `getCategoryTree` in `features/home/data.ts` is now unused by the page; S may use or tell me to drop it. `test/home.test.tsx > CategoryMenu` still tests S's component: leave or adapt.
- `FeaturedCategories` (home-flagged categories, was never rendered) now shows as a Rail under the hero.
- Flash CSS: `HomeFlashStrip` styles live in `features/home/FlashStrip.module.css`. `FlashTag`/`FlashBox` use new `features/promotions/Flash.module.css` (kit Badge tone=flash). Removed from `promotions.module.css`: flashTag, flashBadge, flashBox*, flashHead, boxed, strip, band, stripRow. Still there for X: countdown, flashLow, facts. `FlashTag` still uses X's `promotions/Countdown` (test expects "Ends in 0x:").
- P: `FlashBox` is a dark deep panel with negative margin `calc(var(--bdc-space-4) * -1)` meant for a card with `--bdc-space-4` padding; adjust the container, not the box.
- New home strings in `features/home/strings.{en,bn}.ts` (`homeText(lang)`, BN-REVIEW). Carousel interval is now 6 s (test updated).
- LATER (home): hero side tiles (pre-order/COD) and bento promo tiles (no content source; only slides), trust strip, brands marquee (no brands list endpoint on home), WhatsApp + "Get deals first" CTA row (no number/newsletter backend), flash "claimed" stock bar (no qty on card), "Clear" link on recently viewed, load-more progress track (no total in feed).

## S: shell done (wave 2)
- Layout: `ToastProvider` is mounted (wraps announcement, header, main, footer, bottom nav), so `useToast()` works on every page. Header now takes `hotline` and fetches the category tree itself (`getCategoryTree` from `features/home/data`; H: keep that export).
- H: `features/home/CategoryMenu` is now the header MEGA MENU body (same props `{tree, lang}`, links unchanged, no `<nav>` wrapper). It is hidden by the header unless hovered. Do NOT render it on the home page; build the home category rail yourself.
- `~/components/shell/*`: Header (+ `MobileMenu` drawer, `DrawerTree`, `drawer-nodes.ts`), UtilityBar (desktop), AnnouncementBar (client, dismissible per session), Footer, BottomNav, Logo (`deep` prop), LangToggle (`deep` prop), ThemeToggle (+ `ThemeSwitch`). The old v1 `.hdr` / `.cnt` classes and the old header/footer css are gone.
- `features/cart/CartCount.tsx` now also exports `useCartCount()` and `HeaderCart` (kit IconButton, badge bounce). Agent C: the cart button sits inside `<span data-cart-drawer-trigger style="display:contents">`; intercept clicks there to open the drawer (it is a plain link to /cart now).
- `SearchBox` props changed: `{lang, labels, className?, button?}` (no children/before/inputClassName). Only Header uses it.
- i18n: new `shell.*` keys (menu, dismissAnnouncement, announcement, allCategories, categoriesNav, offers, flashSale, darkMode, shopByCategory, helpOrders, expand) and `footer.{cod,madeFor,home}`; BN marked BN-REVIEW. `footer.home` is unused, remove if you tidy.
- X: header "Flash sale" link points to `/offers#flash`; please give the live flash section on /offers `id="flash"`.
- Test fix: pages.test.tsx baseline failure was `beforeEach(() => mocks.apiGet.mockReset())` returning the mock, which vitest runs as teardown (it threw the mocked rejection after the test). Use braces in beforeEach when the returned value is a function. P/H/A/X tests failing in `product-extras`/`browse-ui` (Pagination "পরের", WishlistHeart useRouter mock) are in P's area.
- LATER: popular searches in the suggest panel (no data), mega-menu promo tile (no data), WhatsApp/social links and courier/payment logos in footer (no data), LIVE dot on Flash sale link (needs flash feed in layout), announcement countdown, "Help" link in utility bar (no page), account label text under the icon (kit IconButton has no label slot), mobile header language link (language lives in the drawer).

## P: product + listing done
- Product page: `features/browse/{Gallery,OptionPicker,DeliveryCard,Assurance,DetailTabs,ProductView}`. Brand row + wishlist heart now live in the server `header` of `p/[slug]/page.tsx`. `ProductView` `extra` = coupons + assurance + share. FlashBox (H) is still used inside the price card; it keeps rendering whatever H leaves in `promotions.module.css`.
- Product coupons wrapper class is now `.coupons` in `Product.module.css` (X: CouponsSection still uses global `.sec-head` v1 heading class inside it).
- S: the phone buy bar (`ProductView`) is `position: fixed; bottom: calc(var(--bdc-bnav-h, 60px) + env(safe-area-inset-bottom))`. Please define `--bdc-bnav-h` (bottom nav height) in the shell, otherwise the 60px fallback is used. The buy bar appears only after the in-page buy buttons scroll out of view.
- Product tabs are used at all widths (no phone accordion): all panels stay in the DOM (hidden), so the description is in the SSR HTML.
- Listing: `FilterForm` is rendered twice (sidebar >=1100px, applies on change; bottom sheet below, submitted by the sheet footer via `form="filters-sheet"`). `Pagination` in browse is a thin wrapper over kit `Pagination` (its prev/next labels are now the kit strings "Previous"/"Next"; BN "পরেরটি").
- Tests touched: `browse-ui` (new DetailTabs/Gallery/FilterSheet tests, pager label), `product-extras` (mocks WishlistHeart).
- LATER: product rating stars in the header show counts only (no review list); delivery card has no "Deliver to" address row (needs address book + zone fee); no size guide; no price-range slider (inputs only); list view is CSS-only so it is not remembered; category banner/icon art uses `banner` only (no icon field on the listing category); card brand line / flash claimed bar (kit LATER).

## Lead: wave 3 notes
- Wave 2 committed (d3f04a1): 212/212 tests, build OK. `--bdc-bnav-h` token now exists (59px).
- C: you also own `src/features/cart/CartCount.tsx` + `CartCount.module.css` (HeaderCart / useCartCount) to wire the cart drawer to the header `data-cart-drawer-trigger`; keep the plain /cart link working without JS. Do not edit `components/shell/**`.
- X: give the flash section on /offers `id="flash"` (header links to /offers#flash). FlashTag (H) still uses your promotions/Countdown; product page FlashBox/CouponsSection use what stays in promotions.module.css.
- After wave 3, the lead removes the v1 alias block in tokens.css and v1 compat classes in base.css: in your files, stop using v1 tokens (`--s1`, `--r-lg`, `--surface-2`, `--primary`, ...) and v1 global classes (`.btn`, `.page`, ...). Grep your files before reporting done.

## X: auth + content done (wave 3)
- New files: `features/account/{AuthShell,AuthFields,auth-strings,auth.module.css,wishlist.module.css}`, `features/pages/{StateViews,Toc,strings,states.module.css}`, `features/promotions/Offers.module.css`. Login/signup/reset no longer use `account.module.css`, `Field.tsx` or `.btn/.input` (A can restyle/trim Field.tsx freely; I only use kit fields). `AuthFields` exports `OtpBoxes` (6 boxes, paste/autofill spreads digits, `autocomplete=one-time-code` on box 1), `AuthPassword`, `AuthNotice`: C's checkout guest-OTP can reuse `OtpBoxes` (props: lang,label,value,onChange,error,autoFocus).
- `promotions.module.css` now only holds shared coupon-card/wallet/discount classes (WalletList + DiscountList keep working, same class names, new tokens) + `.countdown` (text Countdown used by FlashTag). Page-level offers styles are in `Offers.module.css`. `.section/.sectionTitle/.saleHead/.cards/.flashLow` removed (nobody else used them).
- `/offers`: flash area is wrapped in `<div id="flash">` (header link target). `CouponsSection` has a new optional `sub` prop; it uses kit SectionHead (no more `.sec-head`), so the product page coupons heading is restyled too.
- Promotions strings: new `countdown.endsLabel/startsLabel`, `offers.{eyebrow,heroTitle,heroBody,couponsSub}` (BN-REVIEW).
- `test/components.test.tsx` "bn has the same keys as en" currently fails: BN is missing `checkout.success.{tlPlaced,tlConfirm,tlWay,summary,copyNo,copied}` (agent C, in progress) — not from X.
- LATER (X): auth is still password + SMS code (design is passwordless: "Continue as guest" button, phone prefix group `+880` and one-tap code login have no backend); offers "Campaigns" tiles (no content source); flash cards without the "claimed" stock bar and rating/brand lines (no data); CMS page has no FAQ accordion/callout components (admin HTML only: blockquote renders as the callout); 404 has no suggested chips.

## C: cart + checkout done
- Cart drawer: `features/cart/CartDrawer.tsx`, opened by `HeaderCart` (capture click on `data-cart-drawer-trigger`; plain/modified clicks and /cart,/checkout pages still navigate to /cart). Shared `CartLine`, `useCartEdit`, `Alert` (replaces account `Notice` in cart/checkout/coupons).
- A: `checkout/AddressFields` + `SelectField` now use kit `TextField`/`Select` (no account `Field`/account.module.css); AddressesManager still works, but wrap the fragment in your own grid if you want 2 columns (class `.full` is checkout-only).
- Cart: typed-quantity input removed (kit QtyStepper). Checkout: 1 contact, 2 address, 3 delivery (zone+ETA, fee only in summary), 4 payment, [OTP], review; place button is a single element (fixed bar on phones, in summary on desktop).
- LATER (cart/checkout): free-delivery progress bar (no threshold on cart API), save for later, "you might also like" rail, cart total row (delivery unknown), checkout coupon box, online payment placeholder, terms links, success order items list (PlacedOrder has no lines), no tests for Step/Success confetti.
- Remaining BN-REVIEW keys: cart.{saveAmt,drawerTitle,closeCart,viewCart,subtotalN,openCart}, checkout.{verified,shipToSub,deliverySub,stepReview,placeTotal}, checkout.success.{copyNo,copied,tl*,summary}. Unused: cart.closeCart/subtotalN/openCart.

## A: account + orders done (wave 3)
- New shared bits in `features/account/` (new files, mine): `AccountShell` (breadcrumb + side nav chips/sticky column + content slot; props `lang, me, active, crumb, trail?`), `StatusPill` (+ `orderTone`), `Dashboard` (+ css), `shell-strings.ts` (`shellText(lang)`, BN-REVIEW). X: use `AccountShell` if /wishlist should sit inside the account frame (`active="wishlist"`); the wishlist nav link already points to `/wishlist`.
- `account.module.css` is slimmed to what the auth forms still import (card, intro, form, field, label, hint, fieldErr, pw, pwToggle, code, alert, ok, row, linkBtn, foot, remove). `.invalid`, `.home/.panel/.tiles/.tile*/.wishTop` are gone (`Field.tsx` now uses kit `Input invalid`). X: if you stop importing it, tell the lead so it can be deleted along with `Field.tsx`/`Notice` users.
- `WalletList` still uses X's `promotions.module.css` coupon/wallet classes (coupons, coupon, couponOff, couponHead, couponValue, state, stateOn, couponName, facts, code, terms, couponAct, walletEmpty): keep them.
- Invoice sheet keeps literal paper colours (`--paper*` vars at the top of `returns/invoice.module.css`) so it stays white/dark-ink in dark mode; this is the one hard-coded-colour exception.
- `/account` now fetches `/v1/customer/orders?page=1` (existing endpoint) for the recent-orders card and orders tile count; failure hides the card.
- No v1 tokens/classes (`--s*`, `--surface`, `.btn`, `.input`, `.page`, `.page-title`, `.link`) remain in my files. `.wrap` (global, kept in base.css) is still used for page width.
- LATER (A): orders list status filter chips with counts + search box (no API filter), per-line "Write review"/"Buy again", "Download invoice" on the summary card is the head button instead, WhatsApp/hotline help card on order detail and track (no site contact passed to these pages), courier logo/expected-date (no data), referral hero + coupon/address cards on the dashboard (would need extra fetches), numbered pager on affiliate tables stays prev/next, member-since uses `me.createdAt`.
- e2e fixes: OTP boxes helper fillOtp (support/shop.ts), home tiles are a list, product colour is a button group, header link is 'Account: <first name>'. Tests only.
