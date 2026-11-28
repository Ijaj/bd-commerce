import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import { cx } from './cx';
import { Icon, type IconName } from './Icon';
import s from './Nav.module.css';
import { kit } from './strings';

export type Crumb = { label: string; href?: string };

/** Breadcrumb trail; the last item is the current page (not a link). `label` = accessible name of the nav. */
export function Crumbs({
  items,
  label,
  className,
}: {
  items: Crumb[];
  label: string;
  className?: string;
}) {
  return (
    <nav className={cx(s.crumbs, className)} aria-label={label}>
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.href ?? c.label}>
              {last || !c.href ? (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={last ? s.current : undefined}
                >
                  {c.label}
                </span>
              ) : (
                <Link href={c.href}>{c.label}</Link>
              )}
              {last ? null : <Icon name="chevR" size={14} className={s.sep} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Page numbers to show: always first/last, current +-1, "…" for gaps. Pure; exported for tests. */
export function pageWindow(page: number, pages: number): Array<number | 'gap'> {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...set].sort((a, b) => a - b);
  const out: Array<number | 'gap'> = [];
  for (const n of sorted) {
    const last = out[out.length - 1];
    if (typeof last === 'number' && n - last > 1) out.push('gap');
    out.push(n);
  }
  return out;
}

/** Link pagination (server-friendly). `hrefFor(n)` builds each page URL. Renders nothing for a single page. */
export function Pagination({
  page,
  pages,
  hrefFor,
  lang = 'en',
  className,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
  lang?: Lang;
  className?: string;
}) {
  if (pages <= 1) return null;
  const t = kit(lang);
  return (
    <nav className={cx(s.pager, className)} aria-label={t.pagination}>
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} aria-label={t.prev} rel="prev">
          <Icon name="chevL" size={18} />
        </Link>
      ) : null}
      {pageWindow(page, pages).map((n, i) =>
        n === 'gap' ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: gaps have no identity
          <span key={`g${i}`} aria-hidden="true">
            …
          </span>
        ) : n === page ? (
          <span key={n} className={s.on} aria-current="page">
            {localizeDigits(n, lang)}
          </span>
        ) : (
          <Link key={n} href={hrefFor(n)} aria-label={`${t.page} ${localizeDigits(n, lang)}`}>
            {localizeDigits(n, lang)}
          </Link>
        ),
      )}
      {page < pages ? (
        <Link href={hrefFor(page + 1)} aria-label={t.next} rel="next">
          <Icon name="chevR" size={18} />
        </Link>
      ) : null}
    </nav>
  );
}

/** Dashed empty-state panel: round icon, title, short text and an optional action. */
export function EmptyPanel({
  icon = 'pkg',
  title,
  body,
  action,
  role,
  className,
}: {
  icon?: IconName;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
  role?: 'alert' | 'status';
  className?: string;
}) {
  return (
    <section className={cx(s.empty, className)} role={role}>
      <span className={s.art}>
        <Icon name={icon} size={52} strokeWidth={1.3} />
      </span>
      <h2 className={s.emptyT}>{title}</h2>
      {body ? <p className={s.emptyS}>{body}</p> : null}
      {action}
    </section>
  );
}
