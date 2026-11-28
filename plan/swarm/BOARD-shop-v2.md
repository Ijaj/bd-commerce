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
