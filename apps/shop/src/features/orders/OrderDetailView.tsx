import Link from 'next/link';
import { Icon } from '~/components/Icon';
import { Img } from '~/components/Img';
import { StatusChip } from '~/features/account/StatusChip';
import u from '~/features/account/ui.module.css';
import { etaText } from '~/features/checkout/eta';
import { DiscountList } from '~/features/promotions/DiscountList';
import { canRequestReturn, canViewInvoice } from '~/features/returns/logic';
import type { OrderForReturn } from '~/features/returns/types';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { whatsappHref } from '~/lib/site';
import type { ShopContact } from '~/lib/types';
import { CancelOrder } from './CancelOrder';
import { formatDateTime } from './format';
import { ShipmentCards } from './ShipmentCards';
import { Timeline } from './Timeline';
import type { OrderDetail } from './types';

/** Full order for the logged-in customer: items, money, ship-to, status timeline. */
export function OrderDetailView({
  lang,
  o,
  contact,
}: {
  lang: Lang;
  o: OrderDetail;
  contact?: ShopContact;
}) {
  const d = dict(lang).orders;
  const rd = dict(lang).returns;
  const t = dict(lang).v2.account.orders;
  const m = o.money;
  const ret = o as OrderForReturn;
  const paymentStatuses = d.paymentStatuses as Record<string, string>;
  const wa = whatsappHref(contact, `${o.orderNo}`);
  const payName = o.paymentMethod === 'cod' ? d.paymentCod : o.paymentMethod;
  return (
    <>
      <div className={`${u.row} ${u.between} ${u.wrapRow}`}>
        <div className={u.head}>
          <h1 className={u.title}>{fmt(d.orderTitle, { no: localizeDigits(o.orderNo, lang) })}</h1>
          <p className={u.sub}>
            {fmt(t.placedPay, { date: formatDateTime(o.placedAt, lang), pay: payName })}
          </p>
        </div>
        <StatusChip lang={lang} status={o.status} />
      </div>

      <div className={u.trackgrid}>
        <div className={u.stack}>
          <section className={u.cardBox} aria-labelledby="od-items">
            <div className={u.cardH}>
              <h2 id="od-items" className={u.h3}>
                {d.items}
              </h2>
            </div>
            <ul className={u.lines}>
              {o.items.map((it) => (
                <li key={`${it.variantId}`} className={u.line}>
                  <Link
                    className={u.lineThumb}
                    href={href(lang, `/p/${it.slug}`)}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Img image={it.image} sizes="96px" alt="" />
                  </Link>
                  <span className={u.lineInfo}>
                    <Link className={u.lineName} href={href(lang, `/p/${it.slug}`)}>
                      {it.title}
                    </Link>
                    {it.optionsText ? <span className={u.lineVar}>{it.optionsText}</span> : null}
                    <span className={u.lineVar}>
                      {d.qty}: {localizeDigits(it.qty, lang)} × {formatPrice(it.unitPriceP, lang)}
                      {it.qtyCancelled > 0
                        ? ` (${fmt(d.cancelledQty, { n: localizeDigits(it.qtyCancelled, lang) })})`
                        : ''}
                    </span>
                  </span>
                  <span className={u.lineEnd}>
                    {formatPrice(it.lineTotalP, lang)}
                    {it.discountP > 0 ? (
                      <span className={u.lineDisc}>−{formatPrice(it.discountP, lang)}</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className={u.cardBox} aria-labelledby="od-status">
            <div className={u.cardH}>
              <h2 id="od-status" className={u.h3}>
                {d.timeline}
              </h2>
            </div>
            <div className={`${u.cardPad} ${u.stack}`}>
              <Timeline lang={lang} steps={o.history} />
              {o.status === 'processing' ? (
                <p className={u.muted}>
                  {fmt(d.eta, { range: etaText(lang, o.zone.etaMinDays, o.zone.etaMaxDays) })}
                </p>
              ) : null}
              {o.status === 'delivery_failed' ? <p className={u.muted}>{d.failedNote}</p> : null}
              {o.status === 'failed' ? <p className={u.muted}>{d.failedFinal}</p> : null}
              {o.status === 'on_hold' ? <p className={u.muted}>{d.holdNote}</p> : null}
            </div>
          </section>

          <ShipmentCards lang={lang} shipments={o.shipments} />
        </div>

        <div className={u.stack}>
          <section className={`${u.cardBox} ${u.summary}`} aria-labelledby="od-sum">
            <h2 id="od-sum" className={u.h3}>
              {d.summary}
            </h2>
            <DiscountList
              lang={lang}
              rows={o.discounts.map((x) => ({
                name: x.name,
                code: x.code,
                amountP: x.amountP + x.deliveryP,
                freeDelivery: x.deliveryP > 0,
              }))}
            />
            <dl className={u.stackSm} style={{ margin: 0 }}>
              <Row label={d.subtotal} value={formatPrice(m.subtotalP, lang)} />
              {m.autoDiscountP > 0 ? (
                <Row label={d.discount} value={`−${formatPrice(m.autoDiscountP, lang)}`} save />
              ) : null}
              {m.couponDiscountP > 0 ? (
                <Row label={d.coupon} value={`−${formatPrice(m.couponDiscountP, lang)}`} save />
              ) : null}
              <Row label={d.delivery} value={formatPrice(m.deliveryChargeP, lang)} />
              {m.deliveryDiscountP > 0 ? (
                <Row
                  label={d.deliveryDiscount}
                  value={`−${formatPrice(m.deliveryDiscountP, lang)}`}
                  save
                />
              ) : null}
              <Row label={d.total} value={formatPrice(m.grandTotalP, lang)} total />
              {m.paidP > 0 ? <Row label={d.paid} value={formatPrice(m.paidP, lang)} /> : null}
              {m.refundedP > 0 ? (
                <Row label={d.refunded} value={formatPrice(m.refundedP, lang)} />
              ) : null}
              <Row label={d.codDue} value={formatPrice(m.codDueP, lang)} />
            </dl>
            <p className={u.muted}>
              {d.payment}: {payName} · {paymentStatuses[o.paymentStatus] ?? o.paymentStatus}
            </p>
            {canViewInvoice(o) ? (
              <Link
                className="bdc-btn bdc-btn--block"
                href={href(lang, `/order/${o.orderNo}/invoice`)}
              >
                <Icon name="copy" size={16} />
                {rd.invoice}
              </Link>
            ) : null}
          </section>

          <section className={`${u.cardBox} ${u.cardPad} ${u.stackSm}`} aria-labelledby="od-ship">
            <b className={u.b} id="od-ship">
              {d.shipTo}
            </b>
            <address className={u.stackSm} style={{ fontStyle: 'normal' }}>
              <span>{o.shipTo.name}</span>
              <span>{o.shipTo.phone}</span>
              <span>{o.shipTo.line}</span>
              <span>{o.shipTo.placeText}</span>
              {o.shipTo.landmark ? (
                <span className={u.muted}>{fmt(d.landmark, { text: o.shipTo.landmark })}</span>
              ) : null}
            </address>
            {o.customerNote ? (
              <p className={u.muted}>
                {d.note}: {o.customerNote}
              </p>
            ) : null}
          </section>

          {o.canCancel || canRequestReturn(ret) || wa ? (
            <section className={`${u.cardBox} ${u.cardPad} ${u.stackSm}`} aria-labelledby="od-help">
              <b className={u.b} id="od-help">
                {t.changeTitle}
              </b>
              {o.canCancel ? <p className={u.muted}>{t.changeBody}</p> : null}
              <div className={`${u.row} ${u.wrapRow}`}>
                {canRequestReturn(ret) ? (
                  <Link
                    className="bdc-btn bdc-btn--sm"
                    href={`${href(lang, '/account/returns/new')}?order=${encodeURIComponent(o.orderNo)}`}
                  >
                    {rd.requestReturn}
                  </Link>
                ) : null}
                {wa ? (
                  <a
                    className="bdc-btn bdc-btn--accent bdc-btn--sm"
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="whatsapp" size={16} />
                    {t.whatsapp}
                  </a>
                ) : null}
              </div>
              {o.canCancel ? <CancelOrder lang={lang} orderNo={o.orderNo} /> : null}
            </section>
          ) : null}
        </div>
      </div>

      <p>
        <Link className={u.link} href={href(lang, '/account/orders')}>
          {d.back}
        </Link>
      </p>
    </>
  );
}

function Row({
  label,
  value,
  total,
  save,
}: {
  label: string;
  value: string;
  total?: boolean;
  save?: boolean;
}) {
  return (
    <div
      className={total ? u.sumtotal : u.sumrow}
      style={save ? { color: 'var(--bdc-accent-ink)' } : undefined}
    >
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
