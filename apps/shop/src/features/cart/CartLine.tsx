'use client';
import Link from 'next/link';
import { Img } from '~/components/Img';
import { cx, Icon, Price, QtyStepper } from '~/components/ui';
import { FlashTag } from '~/features/promotions/FlashTag';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import s from './CartLine.module.css';
import type { CartLine as CartLineData } from './types';

function problemText(line: CartLineData, lang: Lang): string | null {
  const t = dict(lang).cart.problems;
  switch (line.problem) {
    case 'qty_reduced':
      return fmt(t.qty_reduced, { n: localizeDigits(line.available, lang) });
    case null:
      return null;
    default:
      return t[line.problem];
  }
}

/**
 * One cart line (cart page and cart drawer). A line with a problem blocks checkout, so it shows the
 * reason and drops the stepper unless the quantity can still be fixed (`qty_reduced`).
 */
export function CartLine({
  line: l,
  lang,
  busy,
  flashMsg,
  onQty,
  compact,
}: {
  line: CartLineData;
  lang: Lang;
  busy: boolean;
  flashMsg: string | null;
  onQty: (qty: number) => void;
  compact?: boolean;
}) {
  const d = dict(lang).cart;
  const title = pick(lang, l.titleEn, l.titleBn);
  const options = pick(lang, l.optionsTextEn ?? '', l.optionsTextBn);
  const problem = problemText(l, lang);
  const canChangeQty = l.problem === null || l.problem === 'qty_reduced';
  const onSale = l.compareAtP !== null && l.compareAtP > l.unitPriceP;
  return (
    <li
      className={cx(s.line, l.problem && s.bad, compact && s.compact)}
      aria-busy={busy || undefined}
    >
      <Link className={s.thumb} href={href(lang, `/p/${l.slug}`)} tabIndex={-1} aria-hidden="true">
        <Img image={l.image} sizes="96px" alt="" />
      </Link>
      <div className={s.info}>
        <Link className={s.name} href={href(lang, `/p/${l.slug}`)}>
          {title}
        </Link>
        {options ? <span className={s.opts}>{options}</span> : null}
        {l.flashEndsAt ? <FlashTag endsAt={l.flashEndsAt} lang={lang} /> : null}
        {l.discountP > 0 ? (
          <span className={cx(s.note, s.good)}>
            {fmt(dict(lang).promos.cart.lineDiscount, { amt: formatPrice(l.discountP, lang) })}
          </span>
        ) : null}
        {flashMsg ? (
          <span className={s.problem} role="alert">
            {flashMsg}
          </span>
        ) : null}
        {l.priceChanged ? (
          <span className={s.note}>
            {fmt(d.priceChanged, {
              was: formatPrice(l.priceAtAddP, lang),
              now: formatPrice(l.unitPriceP, lang),
            })}
          </span>
        ) : null}
        {problem ? (
          <span className={s.problem} role="alert">
            {problem}
            {l.problem === 'qty_reduced' && l.maxQty > 0 ? (
              <button type="button" className={s.linkBtn} onClick={() => onQty(l.maxQty)}>
                {fmt(d.setMax, { n: localizeDigits(l.maxQty, lang) })}
              </button>
            ) : null}
          </span>
        ) : null}
        <div className={s.foot}>
          {canChangeQty ? (
            <QtyStepper
              value={l.qty}
              min={1}
              max={l.maxQty}
              size="sm"
              lang={lang}
              disabled={busy}
              onChange={onQty}
            />
          ) : (
            <span className={s.qtyFixed}>
              {d.qty}: {localizeDigits(l.qty, lang)}
            </span>
          )}
          <div className={s.prices}>
            <Price
              lang={lang}
              size="sm"
              priceP={l.unitPriceP * l.qty}
              compareAtP={onSale && l.compareAtP !== null ? l.compareAtP * l.qty : null}
              showOff={false}
            />
            {l.qty > 1 ? (
              <span className={s.unit}>
                {formatPrice(l.unitPriceP, lang)} {d.each}
              </span>
            ) : null}
          </div>
        </div>
        <div className={s.acts}>
          <button type="button" className={s.act} disabled={busy} onClick={() => onQty(0)}>
            <Icon name="close" size={16} />
            <span>{d.remove}</span>
            <span className="sr-only">: {title}</span>
          </button>
        </div>
      </div>
    </li>
  );
}
