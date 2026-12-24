import Link from 'next/link';
import { Img } from '~/components/Img';
import { Button, CardBox, Icon, PageHead } from '~/components/ui';
import { orderTone, StatusPill } from '~/features/account/StatusPill';
import { etaText } from '~/features/checkout/eta';
import { DiscountList } from '~/features/promotions/DiscountList';
import { canRequestReturn, canViewInvoice } from '~/features/returns/logic';
import type { OrderForReturn } from '~/features/returns/types';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { CancelOrder } from './CancelOrder';
import { formatDateTime } from './format';
import s from './orders.module.css';
import { ShipmentCards } from './ShipmentCards';
import { Timeline } from './Timeline';
import type { OrderDetail } from './types';

/** Full order for the logged-in customer: items, money, ship-to, status timeline. */
export function OrderDetailView({ lang, o }: { lang: Lang; o: OrderDetail }) {
  const d = dict(lang).orders;
  const rd = dict(lang).returns;
  const m = o.money;
  const ret = o as OrderForReturn;
  const paymentStatuses = d.paymentStatuses as Record<string, string>;
  return (
    <div className={s.stack}>
      <PageHead
        title={fmt(d.orderTitle, { no: localizeDigits(o.orderNo, lang) })}
        sub={fmt(d.placedOn, { date: formatDateTime(o.placedAt, lang) })}
        actions={
          <div className={s.headActs}>
            <StatusPill tone={orderTone(o.status)}>{d.status[o.status]}</StatusPill>
            {canViewInvoice(o) ? (
              <Button
                variant="outline"
                size="sm"
                href={href(lang, `/order/${o.orderNo}/invoice`)}
                iconLeft={<Icon name="list" size={16} />}
              >
                {rd.invoice}
              </Button>
            ) : null}
            {canRequestReturn(ret) ? (
              <Button
                variant="outline"
                size="sm"
                href={`${href(lang, '/account/returns/new')}?order=${encodeURIComponent(o.orderNo)}`}
                iconLeft={<Icon name="undo" size={16} />}
              >
                {rd.requestReturn}
              </Button>
            ) : null}
          </div>
        }
      />

      <div className={s.cols}>
        <div className={s.stack}>
          <CardBox title={d.timeline}>
            <div className={s.timelineWrap}>
              <Timeline lang={lang} steps={o.history} />
              {o.status === 'processing' ? (
                <p className={s.muted}>
                  {fmt(d.eta, { range: etaText(lang, o.zone.etaMinDays, o.zone.etaMaxDays) })}
                </p>
              ) : null}
              {o.status === 'delivery_failed' ? <p className={s.muted}>{d.failedNote}</p> : null}
              {o.status === 'failed' ? <p className={s.muted}>{d.failedFinal}</p> : null}
              {o.status === 'on_hold' ? <p className={s.muted}>{d.holdNote}</p> : null}
            </div>
          </CardBox>

          <ShipmentCards lang={lang} shipments={o.shipments} />

          <CardBox title={d.items} pad={false}>
            <ul className={s.lines}>
              {o.items.map((it) => (
                <li key={`${it.variantId}`} className={s.line}>
                  <Link
                    className={s.lineThumb}
                    href={href(lang, `/p/${it.slug}`)}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Img image={it.image} sizes="96px" alt="" />
                  </Link>
                  <span className={s.lineInfo}>
                    <Link className={s.lineName} href={href(lang, `/p/${it.slug}`)}>
                      {it.title}
                    </Link>
                    {it.optionsText ? <span className={s.muted}>{it.optionsText}</span> : null}
                    <span className={s.muted}>
                      {d.qty}: {localizeDigits(it.qty, lang)} × {formatPrice(it.unitPriceP, lang)}
                      {it.qtyCancelled > 0
                        ? ` (${fmt(d.cancelledQty, { n: localizeDigits(it.qtyCancelled, lang) })})`
                        : ''}
                    </span>
                    <span className={s.lineFoot}>
                      <b className={s.num}>{formatPrice(it.lineTotalP, lang)}</b>
                      {it.discountP > 0 ? (
                        <span className={s.lineDisc}>−{formatPrice(it.discountP, lang)}</span>
                      ) : null}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </CardBox>
        </div>

        <div className={s.stack}>
          <CardBox title={d.summary}>
            <div className={s.summary}>
              <DiscountList
                lang={lang}
                rows={o.discounts.map((x) => ({
                  name: x.name,
                  code: x.code,
                  amountP: x.amountP + x.deliveryP,
                  freeDelivery: x.deliveryP > 0,
                }))}
              />
              <dl className={s.rows}>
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
              <p className={s.muted}>
                {d.payment}: {o.paymentMethod === 'cod' ? d.paymentCod : o.paymentMethod} ·{' '}
                {paymentStatuses[o.paymentStatus] ?? o.paymentStatus}
              </p>
            </div>
          </CardBox>

          <CardBox title={d.shipTo}>
            <address className={s.address}>
              <span className={s.addrName}>{o.shipTo.name}</span>
              <span>{o.shipTo.phone}</span>
              <span>{o.shipTo.line}</span>
              <span>{o.shipTo.placeText}</span>
              {o.shipTo.landmark ? (
                <span className={s.muted}>{fmt(d.landmark, { text: o.shipTo.landmark })}</span>
              ) : null}
            </address>
            {o.customerNote ? (
              <p className={s.muted}>
                {d.note}: {o.customerNote}
              </p>
            ) : null}
          </CardBox>

          {o.canCancel ? <CancelOrder lang={lang} orderNo={o.orderNo} /> : null}
        </div>
      </div>
    </div>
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
    <div className={`${s.row} ${total ? s.totalRow : ''} ${save ? s.saveRow : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
