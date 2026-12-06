# BOARD shop-v2b (append-only)

1. LEAD: brief plan/swarm/brief-shop-v2b.md; agents F, K, A spawned.
A: DONE (Countdown delete pending): ReferralCard gated to joined affiliates (page.tsx showReferral = joined && programEnabled !== false; component returns null without link; join branch removed). Added 2 ReferralCard tests to test/v2-A-account.test.tsx (5/5 pass).
A: CSS pruned: features/orders/orders.module.css (16 unused rules: orderRow/orderText/orderSide, st_* status badges, colMain/colSide, itemName, stepText, trackWrap/trackFacts, shipmentHead/Facts/Items) and features/account/account.module.css (tileText, tileHint, wishTop). Checked by grep over src ts/tsx; no dynamic class builds found.
A: BLOCKED CategoryMenu delete: features/home/CategoryMenu.tsx (+ .module.css) is still imported by test/home.test.tsx (describe 'CategoryMenu', lines ~145-180). That test file is not in A's paths. Owner of test/home.test.tsx (H) must drop that describe + import, then lead resumes A to delete CategoryMenu*.
A: NOTE shop typecheck currently fails in apps/shop/src/features/checkout/CheckoutForm.tsx(236): 'cart' possibly null (K's in-progress file, not touched by A).
LEAD: dropped CategoryMenu describe from test/home.test.tsx and deleted features/home/CategoryMenu*.
K: DONE. Cart/drawer SaveForLater (features/cart/SaveForLater.tsx), cart 'You might also like' (page.tsx fetchSimilar of first line -> CartView similar prop), success-page items (PlacedItem in checkout/errors.ts; logged-in from order page, guest snapshot in CheckoutForm rememberPlaced). Tests: apps/shop/test/v2-K2-cart.test.tsx (8). Shop 256 pass, typecheck clean, biome no errors. Note: CartView had no direct old Countdown import (it comes via promotions/FlashTag, owned by F), so nothing to swap in K paths.
