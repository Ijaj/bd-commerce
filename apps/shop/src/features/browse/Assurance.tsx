import { cx, Icon, type IconName } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import s from './Product.module.css';

/** Static trust blocks under the buy box: COD, delivery time, returns, and the product's real warranty text. */
export function Assurance({ lang, warranty }: { lang: Lang; warranty: string }) {
  const d = dict(lang).browse;
  const items: { icon: IconName; title: string; body: string; muted?: boolean }[] = [
    { icon: 'cash', title: d.assureCod, body: d.assureCodBody },
    { icon: 'truck', title: d.assureDelivery, body: d.assureDeliveryBody },
    { icon: 'undo', title: d.assureReturns, body: d.assureReturnsBody },
    warranty
      ? { icon: 'verified', title: d.assureWarranty, body: warranty }
      : { icon: 'verified', title: d.assureWarranty, body: d.assureNoWarranty, muted: true },
  ];
  return (
    <ul className={s.assure}>
      {items.map((it) => (
        <li key={it.title} className={cx(s.assureItem, it.muted && s.assureMuted)}>
          <Icon name={it.icon} size={20} />
          <span>
            <b>{it.title}</b>
            {it.body}
          </span>
        </li>
      ))}
    </ul>
  );
}
