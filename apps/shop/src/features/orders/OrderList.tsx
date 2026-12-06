'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '~/components/Icon';
import { EmptyState } from '~/components/States';
import u from '~/features/account/ui.module.css';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { localizeDigits } from '~/lib/format';
import { OrderRow } from './OrderRow';
import { inFilter, type OrderFilter } from './status';
import type { OrderList as OrderListData } from './types';

const FILTERS: OrderFilter[] = ['all', 'confirm', 'way', 'done', 'cancelled'];

/** Orders list: filter chips and number search work on the orders of the loaded page. */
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
  const t = dict(lang).v2.account.orders;
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [q, setQ] = useState('');
  if (data.items.length === 0) {
    return (
      <EmptyState
        lang={lang}
        title={d.listEmpty}
        body={d.listEmptyBody}
        action={
          <Link className="bdc-btn bdc-btn--primary" href={href(lang, '/')}>
            {d.startShopping}
          </Link>
        }
      />
    );
  }
  const label: Record<OrderFilter, string> = {
    all: t.filterAll,
    confirm: t.filterConfirm,
    way: t.filterWay,
    done: t.filterDone,
    cancelled: t.filterCancelled,
  };
  const needle = q.trim().toLowerCase();
  const shown = data.items.filter(
    (o) => inFilter(o.status, filter) && (!needle || o.orderNo.toLowerCase().includes(needle)),
  );
  const count = (f: OrderFilter) => data.items.filter((o) => inFilter(o.status, f)).length;
  const pages = Math.max(1, Math.ceil(data.total / data.limit));
  return (
    <>
      <div className={`${u.row} ${u.between} ${u.wrapRow}`}>
        <label className={u.searchBox}>
          <Icon name="search" size={18} />
          <span className="bdc-sr">{t.searchLabel}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchPlaceholder}
            autoComplete="off"
          />
        </label>
      </div>
      <div className={u.ftabs} role="group" aria-label={t.filterLabel}>
        {FILTERS.map((f) => {
          const n = count(f);
          if (f !== 'all' && n === 0 && filter !== f) return null;
          return (
            <button
              key={f}
              type="button"
              className={`bdc-chip ${filter === f ? 'is-active' : ''}`}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {label[f]} · {localizeDigits(n, lang)}
            </button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <p className={u.muted}>{t.noMatch}</p>
      ) : (
        <ul className={`${u.cardBox} ${u.orowList}`}>
          {shown.map((o) => (
            <li key={o.orderNo}>
              <OrderRow lang={lang} o={o} basePath={basePath} />
            </li>
          ))}
        </ul>
      )}
      {pages > 1 ? (
        <nav className={u.pager} aria-label={d.listTitle}>
          {data.page > 1 ? (
            <Link
              className="bdc-btn bdc-btn--sm"
              href={`${href(lang, basePath)}?page=${data.page - 1}`}
            >
              {d.prev}
            </Link>
          ) : (
            <span />
          )}
          <span className={u.muted}>
            {fmt(d.pageOf, { p: localizeDigits(data.page, lang), n: localizeDigits(pages, lang) })}
          </span>
          {data.page < pages ? (
            <Link
              className="bdc-btn bdc-btn--sm"
              href={`${href(lang, basePath)}?page=${data.page + 1}`}
            >
              {d.next}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </>
  );
}
