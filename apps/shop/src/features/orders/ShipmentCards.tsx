import { Icon } from '~/components/Icon';
import u from '~/features/account/ui.module.css';
import { dict, fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import { formatDateTime } from './format';
import type { OrderDetail } from './types';

type Shipment = OrderDetail['shipments'][number];

const BAD = ['failed', 'returning', 'returned'];

/** One card per live shipment: status, courier box with tracking id + link, the items inside. */
export function ShipmentCards({ lang, shipments }: { lang: Lang; shipments: Shipment[] }) {
  const d = dict(lang).orders;
  if (shipments.length === 0) return null;
  return (
    <section className={u.cardBox} aria-labelledby="od-shipments">
      <div className={u.cardH}>
        <h2 id="od-shipments" className={u.h3}>
          {d.shipmentsTitle}
        </h2>
      </div>
      <ul className={`${u.stack} ${u.cardPad}`} style={{ listStyle: 'none', margin: 0 }}>
        {shipments.map((sh) => {
          const url = safeUrl(sh.trackingUrl);
          return (
            <li key={sh.shipmentNo} className={u.stackSm}>
              <div className={`${u.row} ${u.between}`}>
                <strong>{fmt(d.shipmentNo, { no: localizeDigits(sh.shipmentNo, lang) })}</strong>
                <span className={`${u.status} ${BAD.includes(sh.status) ? u.sRet : u.sShip}`}>
                  {d.shipmentStatus[sh.status]}
                </span>
              </div>
              {sh.courier ? (
                <div className={u.courier}>
                  <span className={u.courierLogo} aria-hidden="true">
                    <Icon name="truck" size={22} />
                  </span>
                  <dl style={{ margin: 0 }}>
                    <div>
                      <dt className="bdc-sr">{d.shipmentCourier}</dt>
                      <dd style={{ margin: 0 }}>
                        <b>{sh.courier.name}</b>
                      </dd>
                    </div>
                    {sh.trackingId ? (
                      <div className={u.muted}>
                        <dt className="bdc-sr">{d.shipmentTrackingId}</dt>
                        <dd style={{ margin: 0 }}>{sh.trackingId}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {url ? (
                    <a
                      className="bdc-btn bdc-btn--soft bdc-btn--sm"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {d.shipmentTrack}
                      <Icon name="arrow-right" size={14} />
                    </a>
                  ) : (
                    <span />
                  )}
                </div>
              ) : null}
              {sh.handedAt ? (
                <p className={u.muted}>
                  {fmt(d.shipmentHanded, { date: formatDateTime(sh.handedAt, lang) })}
                </p>
              ) : null}
              {sh.deliveredAt ? (
                <p className={u.muted}>
                  {fmt(d.shipmentDelivered, { date: formatDateTime(sh.deliveredAt, lang) })}
                </p>
              ) : null}
              <ul className={u.stackSm} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {sh.items.map((it) => (
                  <li key={`${it.title}-${it.qty}`} className={u.muted}>
                    {fmt(d.shipmentQty, { title: it.title, n: localizeDigits(it.qty, lang) })}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Courier links come from outside: only http(s) is opened. */
function safeUrl(url: string | null): string | null {
  return url && /^https?:\/\//i.test(url) ? url : null;
}
