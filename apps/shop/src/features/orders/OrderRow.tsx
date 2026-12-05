import Link from 'next/link';
import { Img } from '~/components/Img';
import { StatusChip } from '~/features/account/StatusChip';
import u from '~/features/account/ui.module.css';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { formatDateTime } from './format';
import type { OrderList } from './types';

type Row = OrderList['items'][number];

/** One order in a list: number, date, item thumb, status chip and total. Whole row is the link. */
export function OrderRow({
  lang,
  o,
  basePath = '/account/orders',
}: {
  lang: Lang;
  o: Row;
  basePath?: string;
}) {
  const d = dict(lang).orders;
  const more = o.itemCount - 1;
  return (
    <Link className={u.orow} href={href(lang, `${basePath}/${o.orderNo}`)}>
      <div>
        <span className={u.orowId}>{localizeDigits(o.orderNo, lang)}</span>{' '}
        <span className={u.muted}>
          · {fmt(d.placedOn, { date: formatDateTime(o.placedAt, lang) })}
        </span>
        <div className={u.thumbs}>
          <span className={u.thumb}>
            <Img image={o.firstImage} sizes="40px" alt="" />
          </span>
          {more > 0 ? (
            <span className={`${u.thumb} ${u.thumbMore}`}>
              +{localizeDigits(more, lang)}
              <span className="bdc-sr">
                {' '}
                {o.itemCount === 1
                  ? d.item1
                  : fmt(d.itemsN, { n: localizeDigits(o.itemCount, lang) })}
              </span>
            </span>
          ) : null}
        </div>
      </div>
      <div className={u.orowRight}>
        <StatusChip lang={lang} status={o.status} />
        <b className={u.num}>{formatPrice(o.grandTotalP, lang)}</b>
      </div>
    </Link>
  );
}
