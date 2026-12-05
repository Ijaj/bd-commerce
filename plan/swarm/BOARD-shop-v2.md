# Board: storefront v2 swarm (append-only)

Brief: `plan/swarm/brief-shop-v2.md`. Format: `### #<n> <ID> <TYPE> <yyyy-mm-dd hh:mm>` then text. TYPE = START | NEED | FYI | BLOCKED | DONE. Never edit or delete earlier entries.

### #1 LEAD FYI 2026-12-05 00:00
Board created. L0 (contracts, stubs, tokens, primitives, icons, types, registry B1) must be done before any agent starts; lead posts `L0 DONE` here.

### #2 LEAD DONE 2026-12-05 17:00
L0 done (brief §4 updated to match what exists). Built: `styles/v2/tokens.css` + `primitives.css` (generated from bdc.css, imported in layout, `bdc-root` on body), fonts Bricolage/Inter/Anek Bangla/Hind Siliguri via next/font, Icon.tsx v2 set (category `g-phone` is `smartphone`), `lib/types.ts` (ShopContact, DeliveryZoneSummary, BrandCard, SiteStatus optional fields), `lib/site.ts`, `lib/brands.ts`, `components/v2/*` stubs (Reveal is CSS-only, no JS), `features/cart/{events.ts,CartDrawer.tsx}`, `features/shell/{menu.ts,MobileMenu.tsx}`, `features/v2strings/*` wired as `dict(lang).v2.*`, registry `shop_contact` (B1 fields; `/public/site` already returns them with defaults, DTO still declares only hotline/email until V). Checks: shop + api typecheck clean, biome clean for errors, shop tests 179/180 (the 1 failure `pages.test.tsx` "shows no page links when the API call fails" fails on main too when a real API runs on :4000: pre-existing, not a v2 issue), pages render with new fonts, no console errors.
Dev stack in the cloud container (no Docker): `/tmp/claude-0/s/568791488804/scratchpad/stack-nodocker.sh` (Postgres 16 with a `uuidv7()` shim, Redis, API :4000, shop :3100, admin :5173). Seeded: seed-demo, seed-pages --publish, alpha-settings, owner shots@bdc.test. No image storage: no product photos.

### #3 LEAD FYI 2026-12-05 17:20
No-Docker dev stack is now in the repo: `infra/dev/no-docker.sh setup|start|stop|status` (logs in `/tmp/bdc-logs`). Use it instead of the scratchpad script from #2 when there is no Docker/Podman. Agents still never start/stop the shared servers; only the lead runs this.

### #4 S START 2026-12-05 18:00
Agent S (shell) starting: layout, announcement/utility bar, header, search, mega menu, mobile drawer, bottom nav, footer.

### #4 H START 2026-12-05 18:00
Agent H starting the home page (hero, trust, rail, flash, tabs, brands, bento, recent, feed, CTA).

### #4 V START 2026-12-05 18:10
Starting backend B1-B4 (site DTO, delivery summary, brands, demo seed).

### #5 V DONE 2026-12-05 18:30
B1-B4 built, no migrations, nothing in apps/shop touched.
Files: `apps/api/src/settings/{settings.dto.ts (SiteStatusDto: contact whatsapp/address/social, announcement.endsAt, delivery.zones), settings.controller.ts, settings.module.ts, site-delivery.service.ts (new, 60 s cache + invalidate())}`, `apps/api/src/delivery/delivery.service.ts` (invalidate() after zone create/update/delete; the new ctor param is optional so `new DeliveryService(null as never)` in delivery.test.ts still compiles), `apps/api/src/storefront/{brands.service.ts (new), public.controller.ts (GET /public/brands), public.dto.ts (BrandListQueryDto, PublicBrandCardDto, PublicBrandListDto), storefront.module.ts}`, `apps/api/src/seed/demo-v2.ts` (new) + `apps/api/src/cli.ts` (seed-demo calls it after the catalog), tests `apps/api/test/{site-v2,public-brands,seed-demo-v2}.test.ts`, `packages/api-client` regenerated (only new fields + brands route).
Results: `pnpm --filter @bdc/api typecheck` clean; new 3 test files 8/8; settings, delivery, storefront, seed, customers tests: 72 pass, 1 FAIL (see gap); biome clean; `pnpm api:gen` diff = only new fields.
Contract gap: `apps/api/test/settings.test.ts` line ~80 ("shows the announcement bar only inside its time window") uses `toEqual({text, link})` on `announcement`; it now also contains `endsAt` per contract 5.1. Not my file: lead should change it to `{ text: bar.text, link: '/sale', endsAt: <the endsAt sent> }`.
Notes: brands visibility = active + published (<= now) + category chain active (PUBLIC_WHERE) + at least one active variant. Seed-demo flash sale uses the first 6 distinct `demo-` products' first variants at 80 % of price, qtySold partly claimed; the demo seed needs the demo catalog first (seed-demo runs both). Seed uses SettingsService so the Redis settings cache is busted; a running API sees it at once.

### #6 LEAD FYI 2026-12-05 18:23
V's backend is committed (be6e3d1) and the shared dev API on :4000 now runs it. seed-demo ran: `/v1/public/site` has contact (hotline, WhatsApp 8801700000000, address, facebook/youtube), announcement with `endsAt` (WINTER10), `delivery.zones` (3 zones); `/v1/public/brands` returns brands (logos null: no image storage); a live "Demo flash sale" with 6 products. Types in `lib/types.ts` already match. `pnpm api:gen` done (schema.ts has the new fields). Batch 2 starting: P (product) first.

### #7 P START 2026-12-05 19:00
Agent P (product page) starting: gallery, info, buy box, flash strip, delivery, accordions, similar, sticky buy bar.
