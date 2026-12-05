import Link from 'next/link';
import { Icon } from '~/components/Icon';
import { ProductCard } from '~/components/ProductCard';
import { HScroll } from '~/components/v2/HScroll';
import { Reveal } from '~/components/v2/Reveal';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { FlashTimer } from '~/features/home/FlashTimer';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { ProductCard as Card } from '~/lib/types';
import { fetchFlashSales } from './api';
import s from './HomeFlashStrip.module.css';

const CARDS = 12;

/**
 * Dark flash-sale block on the home page: the live sale that ends first (LIVE dot + countdown), else
 * the next upcoming sale ("starts in"). Cards carry the claimed-stock bar. Renders nothing when there
 * is no sale, so the home page simply loses the section.
 */
export async function HomeFlashStrip({ lang }: { lang: Lang }) {
  const flash = await fetchFlashSales();
  const live = [...(flash?.live ?? [])].sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt));
  const soon = [...(flash?.upcoming ?? [])].sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  );
  const sale = live[0] ?? soon[0];
  if (!sale) return null;
  const isLive = live[0] !== undefined;
  const t = dict(lang).v2.home;

  // The same product can be on sale in several variants: show it once.
  const seen = new Set<string>();
  const rows = sale.items
    .filter((i) => !isLive || i.remaining > 0)
    .filter((i) => !seen.has(i.productCard.id) && seen.add(i.productCard.id))
    .slice(0, CARDS);
  if (rows.length === 0) return null;
  const name = pick(lang, sale.nameEn, sale.nameBn);

  return (
    <Reveal as="section" className="bdc-wrap" aria-labelledby="h-flash">
      <div className={s.flash}>
        <div className={s.head}>
          <div className={s.titleWrap}>
            <h2 className={s.title} id="h-flash">
              <Icon name="bolt" size={26} />
              {isLive ? t.flashTitle : t.flashSoonTitle}
            </h2>
            {name && name !== t.flashTitle ? <p className={s.name}>{name}</p> : null}
          </div>
          <div className={s.timer}>
            <span>{isLive ? t.flashEndsIn : t.flashStartsIn}</span>
            <FlashTimer endsAt={isLive ? sale.endsAt : sale.startsAt} lang={lang} live={isLive} />
          </div>
          <Link className={`bdc-more ${s.more}`} href={href(lang, '/offers')}>
            {t.flashSeeAll}
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <HScroll ariaLabel={t.flashCards} lang={lang} itemWidth="card" className={s.row}>
          {rows.map((i) => {
            const c: Card = i.productCard;
            return (
              <ProductCard
                key={c.id}
                product={c}
                lang={lang}
                sizes="(max-width: 767px) 44vw, 200px"
                flash={isLive ? { remaining: i.remaining, qtyLimit: i.qtyLimit } : null}
                heart={<WishlistHeart productId={c.id} lang={lang} />}
              />
            );
          })}
        </HScroll>
      </div>
    </Reveal>
  );
}
