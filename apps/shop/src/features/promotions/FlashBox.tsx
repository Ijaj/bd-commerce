import { Icon } from '~/components/Icon';
import { Countdown } from '~/components/v2/Countdown';
import { StockBar } from '~/components/v2/StockBar';
import s from '~/features/product/product.module.css';
import { dict, fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import { lowFlash } from './logic';

/**
 * Product page flash strip, rendered as the first child of the price card: dark "Flash deal" band with the
 * ticking countdown, then scarcity ("only N left"), the claimed bar (when the total is known) and the
 * per-customer limit. `limit` (total units at the flash price) comes from the product API; without it
 * the claimed bar is skipped and only "only N left" shows.
 */
export function FlashBox({
  flash,
  lang,
}: {
  flash: { endsAt: string; remaining: number; perCustomerLimit: number | null; limit?: number };
  lang: Lang;
}) {
  const t = dict(lang).promos.flash;
  const v = dict(lang).v2.product;
  const low = lowFlash(flash.remaining);
  const showBar = !!flash.limit && flash.limit > 0;
  return (
    <>
      <div className={s.deal}>
        <span className={s.dealT}>
          <Icon name="bolt" size={18} />
          {v.flashDeal}
        </span>
        <span className={s.dealEnds}>
          {v.endsIn}
          <Countdown endsAt={flash.endsAt} lang={lang} size="sm" live />
        </span>
      </div>
      {showBar || low || flash.perCustomerLimit ? (
        <div className={s.dealFacts}>
          {showBar ? (
            <StockBar remaining={flash.remaining} total={flash.limit ?? 0} lang={lang} />
          ) : null}
          {low && !showBar ? (
            <p className={s.dealLow}>
              {fmt(t.onlyLeft, { n: localizeDigits(flash.remaining, lang) })}
            </p>
          ) : null}
          {flash.perCustomerLimit ? (
            <p className={s.dealLimit}>
              {fmt(t.limit, { n: localizeDigits(flash.perCustomerLimit, lang) })}
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
