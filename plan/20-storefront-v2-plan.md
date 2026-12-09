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

## 4. Build as a swarm with fixed contracts (no agent waits)

Full contracts, file ownership, rules and per-agent acceptance: **`plan/swarm/brief-shop-v2.md`**; board `plan/swarm/BOARD-shop-v2.md`.

How waiting is removed:
- **L0 (lead, before any agent):** v2 tokens + fonts, global primitive classes (`bdc-btn`, `bdc-chip`, `bdc-badge`, `bdc-price`, `bdc-drawer`, …), every icon, hand-written types for B1–B3 (all optional), helpers `lib/site.ts` / `lib/brands.ts` (fail soft), `shop_contact` registry change, **stubs with final props** for all shared components (`Reveal`, `Skeleton`, `SectionHead`, `HScroll`, `Tabs`, `Countdown`, `StockBar`, `toast`/`Toaster`, `TrustItems`, cart drawer + events, menu), one strings file per agent wired into `dict(lang).v2.*`, and the layout skeleton with everything mounted.
- **Exclusive file ownership** per agent; cross-agent behaviour goes through window events and body attributes fixed in the brief (`bdc:cart-added`, `bdc:cart-drawer`, `bdc:menu`, `bdc:toast`, `body[data-bdc-sticky]`).
- **Frontend never waits for the backend:** new API fields are optional and every UI has a fallback (static delivery copy, brand chips, hidden WhatsApp/social).
- Contract problems go on the board with a local workaround; only the lead changes a contract.

| Agent | Model | Area |
|---|---|---|
| V | Sonnet | backend B1–B4 |
| S | Sonnet | shell (layout, header, mega menu, search, drawer, footer, bottom nav) |
| C | Sonnet | shared components (card, price, countdown, tabs, scroller, reveal, toast, states) |
| H | Sonnet | home |
| P | Sonnet | product page |
| L | Sonnet | category, search, categories, offers, wishlist, CMS, 404/error |
| K | Sonnet | cart, cart drawer, checkout, success, invoice |
| A | Sonnet | account, orders, returns, coupons, affiliate, tracking, auth |
| Q | Haiku | screenshots + mismatch report (last) |

## 5. Order, size and cost

Max 4 agents at once (usage limit). Batch 1: V, S, C, H. Batch 2: P, L, K, A, each starting as soon as a slot frees: they build on the stubs, not on batch-1 output. Q runs after all are done; fix rounds go back to the owners via SendMessage. Lead after each batch: `pnpm api:gen`, typecheck all apps, all tests, `pnpm biome ci .`, e2e, commit per area, push, CI.

## 6. Risks
- `bdc.css` is large: generic primitives become one global file (L0, `bdc-` prefix, no clash with modules); component sections are ported into CSS Modules by their owners.
- The v2 boards don't render standalone: `support.js` (Claude Design runtime) is missing from `shop-v2/`, so lists show `{{…}}`. Agents read the markup + the board script + `bdc.css`. Re-exporting with `support.js` would let agents compare screenshots directly.
- v2 boards may use data the API lacks beyond §2: each agent checks fields against `packages/api-client/src/schema.ts` and doc 19, and reports anything new on the board instead of inventing it.
- e2e selectors tied to old markup: keep `data-testid`s / accessible names stable where possible.
- Web fonts add weight on slow mobile data: subset, `display: swap`, preload only the display face.
- Bangla text in v2 BN boards is AI-written: native review still needed.

## 7. Decisions (owner, 2026-12-05)
- **D1 → C101.** `shop-v2` is the target design for the shop (admin and portal stay on `plan/mockups`).
- **D2 → C102.** All four backend changes: B1, B2, B3, B4.
- **D3 → C103.** "Get deals first" becomes a "Create an account" CTA.
- **D4 → C104.** Full plan, waves 0–4.

## 8. Result (session 18, 2026-12-05)

Built by the swarm (V, S, C, H, P, L, K, A + Q; board `plan/swarm/BOARD-shop-v2.md`), one fix round after Q's review. Checks: typecheck 4 apps clean, shop 248 / admin 276 / portal 29 tests, biome clean on new code, e2e 32/32.

Re-rating from Q's round-2 screenshots (demo data, still no product photos):

| Criterion | Before | After |
|---|---|---|
| Visual consistency and brand | 8 | 9 |
| Typography and hierarchy | 7 | 8.5 |
| Category / listing | 7.5 | 8.5 |
| Product page | 7 | 8 |
| Home / merchandising | 4 | 8 |
| Mobile experience | 6 | 8.5 |
| Trust signals (BD) | 5 | 9 |
| Footer and info | 5 | 8.5 |
| **Average** | **6.2** | **≈ 8.5** |

Open: real product photos (needs image storage + `seed-images`), native Bangla review of all v2 strings, Lighthouse/CLS not measured, dev-only React "script tag" warning on 404 (check in a prod build), flash `qtyLimit` not in the product API (card shows "Only N left" instead of % claimed), featured-category bento hidden while featured = top-level categories, no "Save for later"/"You might also like" on cart, success page lists no items (`PlacedOrder` has none), referral card shows to non-affiliates (invite), account `orders`/`account` CSS modules have unused classes, `features/home/CategoryMenu` unused (delete), old `features/promotions/Countdown.tsx` still used by FlashBox/CartView.


**Follow-ups batch (session 19, 2026-12-06, C105/C106, board `plan/swarm/BOARD-shop-v2b.md`):** done: flash cards show % claimed (API: card `flashClaimedPct`, variant `flash.limit`), success page lists items (customer order items; guests from a cart snapshot in sessionStorage), cart Save for later (to wishlist; guests sign in) + "You might also like" (similar of first line), referral card affiliates only, unused account/orders CSS and `CategoryMenu` removed. Old `promotions/Countdown` is kept (FlashTag's inline layout). Still open: photos, BN review (incl. new cart/success strings), Lighthouse/CLS, 404 dev warning, bento with demo data, browser check of the new cart row + success items.
