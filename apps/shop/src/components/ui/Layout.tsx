import type { ElementType, ReactNode } from 'react';
import { cx } from './cx';
import s from './Layout.module.css';

/** Bordered surface box. `pad` adds the standard padding; `title` adds a header row (with an optional `aside`). */
export function CardBox({
  title,
  aside,
  pad = true,
  as: Tag = 'section',
  className,
  children,
}: {
  title?: ReactNode;
  aside?: ReactNode;
  pad?: boolean;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={cx(s.box, className)}>
      {title ? (
        <div className={s.boxHead}>
          <h2 className={s.boxTitle}>{title}</h2>
          {aside}
        </div>
      ) : null}
      {pad ? <div className={s.pad}>{children}</div> : children}
    </Tag>
  );
}

/** Page title block: h1, optional subtitle and actions slot (right on desktop). */
export function PageHead({
  title,
  sub,
  actions,
  className,
}: {
  title: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cx(s.pagehead, className)}>
      <div>
        <h1 className={s.pageTitle}>{title}</h1>
        {sub ? <p className={s.pageSub}>{sub}</p> : null}
      </div>
      {actions ? <div className={s.actions}>{actions}</div> : null}
    </header>
  );
}

/** Label + value tile (account summary, order totals). `tone` colours the value. */
export function Stat({
  label,
  value,
  hint,
  tone,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'good' | 'sale';
  className?: string;
}) {
  return (
    <div className={cx(s.stat, className)}>
      <span className={s.statLabel}>{label}</span>
      <span className={cx(s.statValue, tone === 'good' && s.good, tone === 'sale' && s.sale)}>
        {value}
      </span>
      {hint ? <span className={s.statHint}>{hint}</span> : null}
    </div>
  );
}
