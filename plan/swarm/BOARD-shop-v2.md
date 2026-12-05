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
