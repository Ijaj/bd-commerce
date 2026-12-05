import type { OrderList } from './types';

export type OrderStatus = OrderList['items'][number]['status'];
export type StatusTone = 'ship' | 'done' | 'wait' | 'cancel' | 'ret';

/** Colour family of an order status chip (boards: ship / done / wait / cancel / ret). */
export function statusTone(s: OrderStatus): StatusTone {
  switch (s) {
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

export type OrderFilter = 'all' | 'confirm' | 'way' | 'done' | 'cancelled';

export const FILTER_STATUSES: Record<Exclude<OrderFilter, 'all'>, OrderStatus[]> = {
  confirm: ['pending_payment', 'processing', 'on_hold'],
  way: ['partially_shipped', 'shipped', 'delivery_failed'],
  done: ['delivered', 'completed'],
  cancelled: ['cancelled', 'failed'],
};

export function inFilter(status: OrderStatus, f: OrderFilter): boolean {
  return f === 'all' || FILTER_STATUSES[f].includes(status);
}

/** Steps of the 5-segment progress bar: how many are done / which one is current. */
export function progressStep(s: OrderStatus): { done: number; now: number | null; bad: boolean } {
  switch (s) {
    case 'pending_payment':
    case 'on_hold':
      return { done: 0, now: 0, bad: false };
    case 'processing':
      return { done: 1, now: 1, bad: false };
    case 'partially_shipped':
    case 'shipped':
      return { done: 3, now: 3, bad: false };
    case 'delivered':
    case 'completed':
      return { done: 5, now: null, bad: false };
    case 'delivery_failed':
      return { done: 3, now: 4, bad: true };
    default:
      return { done: 0, now: null, bad: true };
  }
}
