# Swarm brief: shop v2 follow-ups (C105, C106)

Lead owns this brief, `plan/**`, commits and pushes. Board (append-only, one line per event, prefix with your letter): `plan/swarm/BOARD-shop-v2b.md`.

## Rules (all agents)
- Edit ONLY the paths you own (below). Need a change elsewhere? Write it on the board and stop that part.
- Never commit, never push, never start/stop the stack, never `pkill -f`. `export PATH=/usr/local/bin:$PATH` first (Node 24, pnpm 11).
- Stack (lead runs it): Postgres :5432, Redis :6379, API :4000, shop :3100. API tests: `cd apps/api && DATABASE_URL=postgresql://bdc:bdc@localhost:5432/bdc_test_<letter> TEST_REDIS_DB=<n> pnpm exec vitest run <files>` (create your DB from `bdc_test` if missing: `createdb -h localhost -U bdc -T template1 bdc_test_<letter>` then `pnpm exec prisma migrate deploy` with that URL). Run only the test files you touch.
- Shop: CSS Modules + `--bdc-*` tokens (`apps/shop/src/styles/v2/`), v2 components in `components/v2/`, strings in EN and BN (`dict(lang).v2.*` or the feature's `strings.{en,bn}.ts`). Design source: `shop-v2/` (read markup + `bdc.css`).
- Done = `pnpm --filter @bdc/shop typecheck`, `pnpm --filter @bdc/shop test` (your files), `pnpm exec biome check <your files>` clean. Then post `DONE` on the board with the files changed and anything the lead must do.

## F — flash "% claimed" (Sonnet)
Owns: `apps/api/src/storefront/**`, `apps/api/src/promotions/flash/flash-core.ts` (add fields only), their tests under `apps/api/test/`, `packages/api-client/**` (run `pnpm api:gen` from the root after the DTO change), shop `components/v2/ProductCard*`, `components/v2/StockBar*`, `features/promotions/{FlashBox,FlashTag,FlashSales}.tsx`, `features/product/**` flash bits, `features/home/FlashTimer.tsx`.
Contract:
- Product detail `variants[].flash` gains `limit: int` (= `qtyLimit`). `remaining` stays.
- Card (every list/feed/card shape that has `flashEndsAt`) gains `flashClaimedPct: int | null` = round(100 × qtySold / qtyLimit) of the flash item behind the shown price; null when no live flash. Add `fi.qty_limit, fi.qty_sold` to `FLASH_BY_PRODUCT` in `sql.ts`; keep the query shape (no per-variant lateral).
- Shop: the flash card/product StockBar shows "N% claimed" (EN) / "N% বিক্রি হয়েছে" (BN) from these fields, per `shop-v2` flash card; fall back to "Only N left" when the pct is null.
- Replace the old `features/promotions/Countdown.tsx` with `components/v2/Countdown.tsx` in `FlashBox.tsx` (same look as v2). Do NOT delete the old file (K still uses it in CartView until K swaps it).

## K — cart + success page (Sonnet)
Owns: `apps/shop/src/features/cart/**`, `apps/shop/src/features/checkout/**`, `apps/shop/src/app/[lang]/order/[orderNo]/page.tsx`, `apps/shop/src/app/[lang]/cart/**`, shop tests for these.
Contract:
- Success page lists the ordered items (thumb, title, variant, qty, line total). Logged in: map `items` from `GET /v1/customer/orders/{orderNo}` in the order page into `PlacedOrder.items`. Guest: when the order is placed, store an items snapshot (from the cart) in the same sessionStorage entry `recallPlaced` reads. No backend change. Items section hidden when there are none.
- Cart page + drawer: "Save for later" per line = add to wishlist (existing customer wishlist API/hook in the shop) then remove from cart, with a toast. Guests: link to sign in with `?next=` back to the cart (no cart change).
- Cart page: "You might also like" row of v2 `ProductCard`s (max 8) from `GET /v1/public/products/{slug}/similar` of the first cart line (or the existing similar helper in the shop), excluding products already in the cart; hidden when empty. Not in the drawer.
- Swap the old `features/promotions/Countdown` in `CartView.tsx` for `components/v2/Countdown`.

## A — account + cleanup (Haiku)
Owns: `apps/shop/src/features/account/**`, `apps/shop/src/app/[lang]/account/**`, `apps/shop/src/features/home/CategoryMenu*` (delete).
Contract:
- `ReferralCard` renders only for affiliates (C106); non-affiliates see nothing (no invite). Keep its tests passing (update them).
- Remove CSS classes not referenced by any `.tsx` from the account `orders` and `account` CSS modules (grep each class name in the folder first; `styles['x']`, `styles.x` and `cx()` uses count).
- Delete `features/home/CategoryMenu*` after confirming no imports (`grep -rn CategoryMenu apps/shop/src`).
- After F and K post DONE: if `grep -rn "promotions/Countdown" apps/shop/src` is empty, delete `features/promotions/Countdown.tsx` (+ its CSS/test if any). Post on the board.
