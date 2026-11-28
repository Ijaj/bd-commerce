import type { ReactNode } from 'react';
import { cx } from '~/components/ui';
import s from './StatusPill.module.css';

export type StatusTone = 'ship' | 'done' | 'wait' | 'cancel' | 'ret';

/** Dot + label pill (order / return / shipment status). */
export function StatusPill({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return <span className={cx(s.pill, s[tone])}>{children}</span>;
}

export function orderTone(status: string): StatusTone {
  switch (status) {
    case 'shipped':
    case 'partially_shipped':
      return 'ship';
    case 'delivered':
    case 'completed':
      return 'done';
    case 'cancelled':
      return 'cancel';
    case 'delivery_failed':
    case 'failed':
      return 'ret';
    default:
      return 'wait';
  }
}
