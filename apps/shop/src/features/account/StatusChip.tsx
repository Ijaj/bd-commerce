import { type OrderStatus, statusTone } from '~/features/orders/status';
import { dict, type Lang } from '~/i18n';
import u from './ui.module.css';

const TONE = { ship: u.sShip, done: u.sDone, wait: u.sWait, cancel: u.sCancel, ret: u.sRet };

/** Order status pill (coloured dot + label). */
export function StatusChip({ lang, status }: { lang: Lang; status: OrderStatus }) {
  const d = dict(lang).orders;
  return <span className={`${u.status} ${TONE[statusTone(status)]}`}>{d.status[status]}</span>;
}
