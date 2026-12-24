import type { Lang } from '~/i18n';
import { formatPrice, localizeDigits } from '~/lib/format';
import s from './Price.module.css';
import { cx } from './ui/cx';

/**
 * Price block: current price (sale colour while discounted), struck-through old price and "-N%" text
 * (when compareAtP > priceP). `size`: "md" (card, default), "sm", "lg" (product page).
 * `showOff={false}` hides the "-N%" (cards show it as a badge on the image instead).
 * `saveLabel` (e.g. "You save") adds a "You save ৳X" line under the price when on sale.
 */
export function Price({
  lang,
  priceP,
  compareAtP,
  discountPct,
  size = 'md',
  showOff = true,
  saveLabel,
  className,
}: {
  lang: Lang;
  priceP: number;
  compareAtP?: number | null;
  discountPct?: number | null;
  size?: 'sm' | 'md' | 'lg';
  showOff?: boolean;
  saveLabel?: string;
  className?: string;
}) {
  const onSale = compareAtP != null && compareAtP > priceP;
  return (
    <div className={cx(s.price, size !== 'md' && s[size], className)}>
      <span className={cx(s.now, onSale && s.isSale)}>{formatPrice(priceP, lang)}</span>
      {onSale ? (
        <>
          <s className={s.was}>
            <span className="sr-only">{lang === 'bn' ? 'আগের দাম' : 'Was'} </span>
            {formatPrice(compareAtP, lang)}
          </s>
          {showOff && discountPct ? (
            <span className={s.off}>-{localizeDigits(discountPct, lang)}%</span>
          ) : null}
          {saveLabel ? (
            <span className={s.save}>
              {saveLabel} {formatPrice(compareAtP - priceP, lang)}
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
