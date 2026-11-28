import Link from 'next/link';
import { EmptyState } from '~/components/States';
import { Button, CardBox, Pagination } from '~/components/ui';
import { StatusPill } from '~/features/account/StatusPill';
import { formatDateTime } from '~/features/orders/format';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { localizeDigits } from '~/lib/format';
import { returnTone } from './logic';
import s from './returns.module.css';
import type { CustomerReturnList } from './types';

export function ReturnList({ lang, data }: { lang: Lang; data: CustomerReturnList }) {
  const d = dict(lang).returns;
  if (data.items.length === 0) {
    return (
      <EmptyState
        lang={lang}
        title={d.listEmpty}
        body={d.listEmptyBody}
        action={
          <Button variant="primary" href={href(lang, '/account/orders')}>
            {d.viewOrders}
          </Button>
        }
      />
    );
  }
  const pages = Math.max(1, Math.ceil(data.total / data.limit));
  return (
    <>
      <CardBox pad={false} as="div">
        <ul className={s.list}>
          {data.items.map((r) => {
            const n = r.items.reduce((sum, i) => sum + i.qty, 0);
            return (
              <li key={r.returnNo}>
                <Link className={s.row} href={href(lang, `/account/returns/${r.returnNo}`)}>
                  <span className={s.rowText}>
                    <span className={s.rowId}>{localizeDigits(r.returnNo, lang)}</span>
                    <span className={s.muted}>
                      {fmt(d.forOrder, { no: localizeDigits(r.orderNo, lang) })} ·{' '}
                      {n === 1 ? d.item1 : fmt(d.itemsN, { n: localizeDigits(n, lang) })}
                    </span>
                    <span className={s.muted}>
                      {fmt(d.requestedOn, { date: formatDateTime(r.requestedAt, lang) })}
                    </span>
                  </span>
                  <StatusPill tone={returnTone(r.status)}>{d.status[r.status]}</StatusPill>
                </Link>
              </li>
            );
          })}
        </ul>
      </CardBox>
      <Pagination
        page={data.page}
        pages={pages}
        lang={lang}
        className={s.pager}
        hrefFor={(n) => `${href(lang, '/account/returns')}?page=${n}`}
      />
    </>
  );
}
