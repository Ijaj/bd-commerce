import Link from 'next/link';
import { Img } from '~/components/Img';
import { orderTone, StatusPill } from '~/features/account/StatusPill';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { formatDateTime } from './format';
import s from './orders.module.css';
import type { OrderList } from './types';

/** One order in a list: id, date, thumbnail + item count on the left, status and total on the right. */
export function OrderRow({
  lang,
  o,
  basePath = '/account/orders',
}: {
  lang: Lang;
  o: OrderList['items'][number];
  basePath?: string;
}) {
  const d = dict(lang).orders;
  return (
    <Link className={s.orow} href={href(lang, `${basePath}/${o.orderNo}`)}>
      <span>
        <span className={s.orderId}>{localizeDigits(o.orderNo, lang)}</span>{' '}
        <span className={s.muted}>
          · {fmt(d.placedOn, { date: formatDateTime(o.placedAt, lang) })}
        </span>
        <span className={s.thumbs}>
          <span className={s.thumb}>
            <Img image={o.firstImage} sizes="40px" alt="" />
          </span>
          <span className={s.muted}>
            {o.itemCount === 1 ? d.item1 : fmt(d.itemsN, { n: localizeDigits(o.itemCount, lang) })}
          </span>
        </span>
      </span>
      <span className={s.orowRight}>
        <StatusPill tone={orderTone(o.status)}>{d.status[o.status]}</StatusPill>
        <span className={s.num}>{formatPrice(o.grandTotalP, lang)}</span>
      </span>
    </Link>
  );
}
