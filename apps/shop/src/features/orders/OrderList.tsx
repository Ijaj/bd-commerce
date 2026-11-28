import { EmptyState } from '~/components/States';
import { Button, CardBox, Pagination } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { OrderRow } from './OrderRow';
import s from './orders.module.css';
import type { OrderList as OrderListData } from './types';

export function OrderList({
  lang,
  data,
  basePath,
}: {
  lang: Lang;
  data: OrderListData;
  basePath: string;
}) {
  const d = dict(lang).orders;
  if (data.items.length === 0) {
    return (
      <EmptyState
        lang={lang}
        title={d.listEmpty}
        body={d.listEmptyBody}
        action={
          <Button variant="primary" href={href(lang, '/')}>
            {d.startShopping}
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
          {data.items.map((o) => (
            <li key={o.orderNo}>
              <OrderRow lang={lang} o={o} basePath={basePath} />
            </li>
          ))}
        </ul>
      </CardBox>
      <Pagination
        page={data.page}
        pages={pages}
        lang={lang}
        className={s.pager}
        hrefFor={(n) => `${href(lang, basePath)}?page=${n}`}
      />
    </>
  );
}
