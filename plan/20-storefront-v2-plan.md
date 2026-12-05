# Storefront to 8+: implementation plan

Written 2026-12-05 (session 18). Goal: take the storefront design rating from **6.2 to 8+** with only the backend changes that are really needed. Status: **approved** (C101–C104, 2026-12-05): shop-v2 is the target, backend B1–B4, full scope.

## 1. Where we start

Session 18 rated the current shop from screenshots of `main` (demo data, no product photos):

| Criterion | Now | Target | What gets it there |
|---|---|---|---|
| Visual consistency and brand | 8 | 9 | v2 tokens and components everywhere, one card, one section header |
| Typography and hierarchy | 7 | 8.5 | v2 type pairing (Bricolage Grotesque + Inter, Hind Siliguri / Anek Bangla), display-size section titles, stronger card titles |
| Category / listing | 7.5 | 8.5 | category banner, active-filter chips, bottom-sheet filters on mobile, skeletons |
| Product page | 7 | 8.5 | gallery with thumbs, delivery block, assurance row, warranty, accordions, sticky buy bar |
| Home / merchandising | 4 | 8.5 | hero, trust strip, category rail, flash block, tabbed rails, featured tiles, brands, recently viewed, WhatsApp CTA; **a good fallback when nothing is configured** |
| Mobile experience | 6 | 8.5 | sticky buy bar, drawer menu, bottom sheet, 44 px targets, condensing header |
| Trust signals (BD) | 5 | 8.5 | COD / delivery fee and time / returns / genuine / hotline + WhatsApp, visible on home, product, cart, footer |
| Footer and info | 5 | 8 | hotline, WhatsApp, email, address, social, payment + courier logos, CMS links |
| **Average** | **6.2** | **≈ 8.5** | |

## 2. The design already exists: `shop-v2/`

The owner commissioned a full storefront redesign from Claude Design (prompt `plan/18-storefront-redesign-prompt.md`, data contract `plan/19-storefront-pages-api.md`) and committed it as `shop-v2/` (de1932a): 40 boards at 390 and 1280 px, light, dark and Bangla, plus `Tokens`, `Components`, `Motion`, `States` and a 1,521-line `bdc.css`. **None of it is in `apps/shop` yet.** It covers every weakness above, so this plan is: **port `shop-v2` into `apps/shop`**, plus a few small backend changes for the parts of v2 the API can't feed.

v2 parts that need special handling:

| v2 element | Handling |
|---|---|
| Star rating under product title (`bdc-info__stars`, `bdc-rating`) | **Hide** (no reviews until step 8; doc 19 trap) |
| "Top brands" logo rail | Needs B3 (public brands with logos); without it, text chips linking `/search?brand=` |
| "Order on WhatsApp" CTA | Needs B1 (WhatsApp number); hidden when empty |
| "Get deals first" SMS signup | No backend. Replace with "Create an account" CTA or drop (decision D3) |
| Delivery block on product page (`bdc-delivery__rows`) | Real fees and days from B2; static copy if B2 is skipped |
| Footer social icons | Need B1 (social links); each hidden when empty |
| Footer payment/courier logos | Static assets (COD, bKash later, Steadfast, Pathao): frontend only |

## 3. Backend changes (only these)

All are small, need **no migration**, and keep doc 19's rule for everything else.

- **B1. Contact setting: WhatsApp, address, social links.** Extend `shop_contact` in `apps/api/src/settings/registry.ts` with optional `whatsapp`, `address` `{en, bn}`, `facebookUrl`, `instagramUrl`, `youtubeUrl`, `tiktokUrl` (defaults empty; old stored values stay valid). Returned by `GET /v1/public/site` → `contact`. Admin settings form renders from the JSON Schema, so no admin code. Feeds: WhatsApp CTA, utility bar, footer, product assurance row.
- **B2. Delivery summary on `GET /v1/public/site`.** Add `delivery: { zones: [{ nameEn, nameBn, baseChargeP, etaMinDays, etaMaxDays, freeAboveP, isDefault }] }` from `delivery_zones` (sorted by `sort`, cached with the site payload, invalidated when a zone changes). Feeds: product delivery block ("Inside Dhaka ৳60 · 1–2 days, outside ৳120 · 3–5 days"), trust strip, cart note. Without it, those show static copy that can go out of date when zones change.
- **B3. `GET /v1/public/brands` (recommended, optional).** Brands that have active products, with `slug`, `name`, `logo` (image set, may be null), product count; `?limit=`. Brands already have `logoMediaId`. Feeds: home "Top brands" rail (logos), mobile drawer. Links stay `/search?brand=<slug>` (no brand pages).
- **B4. Dev-only demo content.** Extend `seed-demo` with 3 carousel slides (text only if no image storage), one live flash sale, `shop_contact` sample values, and a `store_info`/announcement sample, so a fresh DB shows the full home page. `seed-images` already adds photos when storage is up. Refused in production like the rest.

Not doing (frontend works around them): ratings/reviews (step 8), add-to-cart from cards (cards have no variant id; v2 already designs without it), brand pages, newsletter, live chat, delivery estimate by the visitor's own area.

After B1–B3: `pnpm api:gen`, API tests for the new fields, update doc 19 and the dev manual settings table.

## 4. Frontend build (port of `shop-v2`)

Rules for every task: open the matching v2 board first (`Main` = Home 1280 light); CSS Modules + `--bdc-*` tokens, no new runtime dependencies; EN and BN strings in the feature's `strings.*.ts`; motion off under `prefers-reduced-motion`; no layout shift (fixed aspect ratios); keep existing data fetching, routes, SEO and tests working (update tests where markup changes).

### Wave 0: foundation (lead or one Sonnet agent; everything else depends on it)
1. **Tokens:** replace `apps/shop/src/styles/tokens.css` with v2 tokens from `shop-v2/Tokens.dc.html` / `bdc.css` (light + dark on `data-mantine-color-scheme`). Map old token names that other code still uses.
2. **Fonts:** `next/font/google` (self-hosted at build, no runtime request) for Bricolage Grotesque, Inter, Hind Siliguri, Anek Bangla; BN routes switch the body/display font.
3. **Split `bdc.css`:** global base (reset, `bdc-wrap`, `bdc-sechead`, buttons, chips, badges, inputs) in `styles/base.css`; component rules move into each component's `.module.css` during waves 1–3. Track progress with a checklist of `bdc.css` sections.
4. **Motion helpers:** `Reveal` (IntersectionObserver adds `is-in` once, staggered children), shimmer `Skeleton`, `HScroll` (snap scroller with arrows on desktop), `Tabs` with sliding indicator, `Countdown` (ticking digits, LIVE dot), toast store.

### Wave 1 (2 Sonnet agents in parallel)
- **S1 Shell:** announcement bar (dismissible, countdown when `endsAt`), utility bar (hotline, WhatsApp, track order, language, theme), header that condenses on scroll, desktop category mega-menu (`categories/tree`, icons), mobile drawer (tree + prefs), bottom nav with badges, footer (B1 contact + social, CMS links from `/public/pages`, payment/courier logos, language), toasts. Boards: any page header/footer, `Components-*`.
- **S2 Components:** product card in every state (default, sale, flash with claimed bar, new, pre-order with date, upcoming, out of stock, skeleton; hover zoom + lift, wishlist heart burst, "N sold" from `soldCount`, no stars, no quick-add), price block, badges, section header, empty/error states, breadcrumb, pagination/load more. Boards: `Components-*`, `States-*`.

### Wave 2 (3 Sonnet agents in parallel)
- **S3 Home** (`Main`, `Home-390-*`): hero carousel (progress indicators, swipe; desktop side tiles reuse slides 2–3), trust strip (B2 fees/times), category rail (`featuredCategories`, icons), flash block (`/public/flash-sales`, countdown, claimed bars, scroller), "Picked for you" tabbed rails (New / Popular / On sale via `GET /public/products?sort=`), featured category tiles (category `banner`), Top brands (B3 or chips), recently viewed, "More to explore" feed + load more, WhatsApp + account CTAs. **Fallbacks:** no slides → gradient hero with static copy and CTAs to `/offers` and `/categories`; no flash → block hidden; no recently viewed → hidden. Home must look complete on an empty, freshly seeded shop.
- **S4 Product page** (`Product-*`): gallery (thumbs, swipe + dots on mobile, hover zoom on desktop, count, badges), info (brand row, title, no stars, `soldCount`, tags), price card with savings, flash deal strip, colour swatches + size pills (sold-out disabled), stock bar at ≤ 5, add/buy with cart-badge bounce and button → qty stepper, product coupons, delivery block (B2), assurance row (COD, returns, genuine, warranty text), accordions (description, specs incl. dimensions, warranty), share row, similar products scroller, **sticky buy bar on mobile**, pre-order date.
- **S5 Listing family** (`Listing-*`, `Offers-*`, `Page-*`): category page (category banner + subcategory rail with icons, filter sidebar → bottom sheet on mobile, active-filter chips, result count, sort, skeleton on change, empty state; hide the rating filter and `sort=rating`), search (same + suggestions dropdown restyle), `/categories`, `/offers`, `/wishlist`, CMS page template, 404.

### Wave 3 (2 Sonnet agents)
- **S6 Cart and checkout** (`Cart-*`, `CartDrawer-*`, `Checkout-*`, `Success-*`): cart drawer on add-to-cart, cart page, coupon box + suggestions, summary with B2 delivery note, numbered calm checkout with sticky place-order bar on mobile, free-delivery progress from `freeDeliveryRemainingP` (checkout only), success page.
- **S7 Account and auth** (`Account-*`, `Orders-*`, `OrderDetail-*`, `Tracking-*`, `Auth-*`): dashboard cards, orders, order detail (item images, zone name), tracking stepper with courier link, returns/addresses/coupons/affiliate restyle, login/signup/reset split layout, OTP boxes with auto-advance.

### Wave 4: verify and re-rate (Haiku agent for screenshots, lead for the verdict)
- Seeded data **with photos** (`seed-demo` + `seed-images`, needs image storage up) and B4 content.
- Screenshot every page at 390 and 1280, light, dark and BN; compare side by side with the matching v2 board; fix list goes back to the owning agent (SendMessage).
- Checks: Lighthouse mobile on home and product (LCP = hero, CLS < 0.05), reduced-motion, keyboard focus, AA contrast in both themes.
- Tests: shop unit tests, `cd e2e && pnpm test:e2e` (selectors may change), typecheck, `pnpm biome ci .`.
- Re-rate with the same 8 criteria. **Done = average ≥ 8 and no criterion below 7.**

## 5. Order, size and cost

| Wave | Agents | Depends on | Rough size |
|---|---|---|---|
| B1–B4 | lead | none | small (half a session) |
| 0 Foundation | 1 Sonnet (or lead) | none | medium |
| 1 Shell + components | 2 Sonnet | 0 | medium each |
| 2 Home / product / listing | 3 Sonnet | 1 | large (home, product), medium |
| 3 Cart+checkout / account+auth | 2 Sonnet | 1 | medium each |
| 4 Verify | 1 Haiku + lead | 2, 3 | medium |

Waves 2 and 3 can overlap (max 3–4 agents at once, swarm playbook in CLAUDE.md). Brief + board per wave: `plan/swarm/brief-shop-v2*.md`, `BOARD-shop-v2.md`. Commit per wave, push, check CI.

**Shortcut if budget is tight:** waves 0, 1 and 2 plus B1/B2 already move home, product, mobile, trust and footer, the criteria that score lowest. Expected ≈ 8.0 without wave 3; wave 3 makes the whole shop consistent (cart and account would otherwise keep the old look).

## 6. Risks
- `bdc.css` is global and large: porting it as one global file is faster but breaks the CSS Modules rule and risks clashes with existing modules. Plan splits it per component (more work, cleaner).
- v2 boards may use data the API lacks beyond §2: each agent checks fields against `packages/api-client/src/schema.ts` and doc 19, and reports anything new on the board instead of inventing it.
- e2e selectors tied to old markup: keep `data-testid`s / accessible names stable where possible.
- Web fonts add weight on slow mobile data: subset, `display: swap`, preload only the display face.
- Bangla text in v2 BN boards is AI-written: native review still needed.

## 7. Decisions (owner, 2026-12-05)
- **D1 → C101.** `shop-v2` is the target design for the shop (admin and portal stay on `plan/mockups`).
- **D2 → C102.** All four backend changes: B1, B2, B3, B4.
- **D3 → C103.** "Get deals first" becomes a "Create an account" CTA.
- **D4 → C104.** Full plan, waves 0–4.
