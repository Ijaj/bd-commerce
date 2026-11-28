import Link from 'next/link';
import { ProductCard } from '~/components/ProductCard';
import { Countdown, Icon, LiveDot, Rail, Reveal } from '~/components/ui';
import s from '~/features/home/FlashStrip.module.css';
import { homeText } from '~/features/home/strings';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { fetchFlashSales } from './api';

const CARDS = 8;

/** Panel above the home feed: nearest-ending live sale, up to 8 cards. Renders nothing when none is live. */
export async function HomeFlashStrip({ lang }: { lang: Lang }) {
  const flash = await fetchFlashSales();
  const live = [...(flash?.live ?? [])].sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt));
  const sale = live[0];
  if (!sale) return null;
  const t = dict(lang).promos.flash;
  // The same product can be on sale in several variants.
  const seen = new Set<string>();
  const cards = sale.items
    .map((i) => i.productCard)
    .filter((c) => !seen.has(c.id) && seen.add(c.id))
    .slice(0, CARDS);
  return (
    <Reveal as="section" className="wrap">
      <div className={s.panel}>
        <div className={s.head}>
          <div className={s.titleRow}>
            <h2 className={s.title} id="h-flash">
              <Icon name="bolt" size={26} />
              {t.badge}
            </h2>
            <LiveDot lang={lang} />
          </div>
          <div className={s.timer}>
            <span>{homeText(lang).flashEndsIn}</span>
            <Countdown endsAt={sale.endsAt} lang={lang} variant="deep" />
          </div>
          <Link className={s.all} href={href(lang, '/offers')}>
            {t.seeAll}
            <Icon name="arrowR" size={16} />
          </Link>
        </div>
        <Rail label={t.badge} itemWidth="168px" lang={lang}>
          {cards.map((c) => (
            <ProductCard key={c.id} product={c} lang={lang} sizes="200px" />
          ))}
        </Rail>
      </div>
    </Reveal>
  );
}
