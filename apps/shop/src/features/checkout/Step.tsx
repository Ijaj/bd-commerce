import type { ReactNode } from 'react';
import { cx, Icon } from '~/components/ui';
import s from './checkout.module.css';

/** One numbered checkout card. `done` swaps the number for a check mark. */
export function Step({
  n,
  id,
  title,
  sub,
  done,
  aside,
  children,
}: {
  n: number;
  id: string;
  title: ReactNode;
  sub?: ReactNode;
  done?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={cx(s.step, done && s.done)} aria-labelledby={id}>
      <div className={s.stepHead}>
        <span className={s.num} aria-hidden="true">
          {done ? <Icon name="check" size={16} strokeWidth={2.6} /> : n}
        </span>
        <h2 id={id} className={s.stepTitle}>
          {title}
          {sub ? <small>{sub}</small> : null}
        </h2>
        {aside}
      </div>
      <div className={s.stepBody}>{children}</div>
    </section>
  );
}
