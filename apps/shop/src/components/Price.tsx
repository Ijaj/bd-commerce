import { dict, fmt, type Lang } from '~/i18n';
import { formatPrice, localizeDigits } from '~/lib/format';
import s from './Price.module.css';

/**
 * Price block: current price (sale colour while discounted), struck-through old price and "-N%"
 * (when compareAtP > priceP and `discountPct` is given). `size`: "sm", "md" (card, default), "lg"
 * (product page). `showSave` adds "You save ৳X" under the price (product page, only when on sale).
 */
export function Price({
  lang,
  priceP,
  compareAtP,
  discountPct,
  size = 'md',
  showSave = false,
}: {
  lang: Lang;
  priceP: number;
  compareAtP?: number | null;
  discountPct?: number | null;
  size?: 'sm' | 'md' | 'lg';
  showSave?: boolean;
}) {
  const t = dict(lang).v2.card;
  const onSale = compareAtP != null && compareAtP > priceP;
  const cls = ['bdc-price', size === 'lg' ? 'bdc-price--lg' : '', size === 'sm' ? s.sm : '']
    .filter(Boolean)
    .join(' ');
  return (
    <div className={cls}>
      <span className={`bdc-price__now bdc-num ${onSale ? 'is-sale' : ''}`}>
        {formatPrice(priceP, lang)}
      </span>
      {onSale ? (
        <>
          <s className="bdc-price__was">
            <span className="bdc-sr">{t.was} </span>
            {formatPrice(compareAtP, lang)}
          </s>
          {discountPct ? (
            <span className="bdc-badge bdc-badge--sale">-{localizeDigits(discountPct, lang)}%</span>
          ) : null}
          {showSave ? (
            <span className="bdc-price__save">
              {fmt(t.save, { amt: formatPrice(compareAtP - priceP, lang) })}
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
