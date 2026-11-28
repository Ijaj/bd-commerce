import { ProductCard } from '~/components/ProductCard';
import { Countdown, Icon, LiveDot, Rail } from '~/components/ui';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import { lowFlash } from './logic';
import s from './Offers.module.css';
import type { FlashSale } from './types';

/** One flash sale: name, countdown (to end, or to start for upcoming) and its product cards. */
export function FlashSaleBlock({
  sale,
  lang,
  upcoming = false,
  max,
}: {
  sale: FlashSale;
  lang: Lang;
  upcoming?: boolean;
  max?: number;
}) {
  const t = dict(lang).promos;
  const name = pick(lang, sale.nameEn, sale.nameBn);
  const items = max ? sale.items.slice(0, max) : sale.items;
  return (
    <section className={s.flash} aria-label={name}>
      <div className={s.flashHead}>
        <div className={s.flashTitleRow}>
          <h2 className={s.flashTitle}>
            <Icon name="bolt" size={26} />
            {name}
          </h2>
          {upcoming ? null : <LiveDot lang={lang} />}
        </div>
        <div className={s.timer}>
          <span>{upcoming ? t.countdown.startsLabel : t.countdown.endsLabel}</span>
          <Countdown endsAt={upcoming ? sale.startsAt : sale.endsAt} lang={lang} variant="deep" />
        </div>
      </div>
      <Rail label={name} lang={lang} itemWidth="190px">
        {items.map((it) => (
          <div key={it.variantId}>
            <ProductCard
              product={it.productCard}
              lang={lang}
              sizes="(max-width: 640px) 50vw, 200px"
            />
            {!upcoming && lowFlash(it.remaining) ? (
              <p className={s.left}>
                {fmt(t.offers.leftOf, { n: localizeDigits(it.remaining, lang) })}
              </p>
            ) : null}
          </div>
        ))}
      </Rail>
    </section>
  );
}
