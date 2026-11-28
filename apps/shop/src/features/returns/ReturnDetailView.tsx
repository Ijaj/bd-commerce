import Link from 'next/link';
import { CardBox, Icon, PageHead } from '~/components/ui';
import { StatusPill } from '~/features/account/StatusPill';
import { formatDateTime } from '~/features/orders/format';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { returnSteps, returnTone } from './logic';
import s from './returns.module.css';
import type { CustomerReturn } from './types';

/** One return: status progress, items with reasons, fault/shipping note, linked refunds. */
export function ReturnDetailView({ lang, r }: { lang: Lang; r: CustomerReturn }) {
  const d = dict(lang).returns;
  const steps = returnSteps(r.status);
  return (
    <div className={s.stack}>
      <PageHead
        title={fmt(d.returnTitle, { no: localizeDigits(r.returnNo, lang) })}
        sub={
          <>
            <Link className={s.headLink} href={href(lang, `/account/orders/${r.orderNo}`)}>
              {fmt(d.forOrder, { no: localizeDigits(r.orderNo, lang) })}
            </Link>{' '}
            · {fmt(d.requestedOn, { date: formatDateTime(r.requestedAt, lang) })}
          </>
        }
        actions={<StatusPill tone={returnTone(r.status)}>{d.status[r.status]}</StatusPill>}
      />

      <CardBox title={d.progress}>
        <div className={s.stack}>
          <ol className={s.steps}>
            {steps.map((st) => (
              <li key={st.status} className={s[`step_${st.state}`]}>
                <span className={s.dot} aria-hidden="true">
                  {st.state === 'done' ? <Icon name="check" size={15} strokeWidth={2.2} /> : null}
                </span>
                <span>{d.status[st.status]}</span>
                {st.state === 'current' ? (
                  <span className="sr-only"> ({d.status[st.status]})</span>
                ) : null}
              </li>
            ))}
          </ol>
          <p className={s.hint}>{d.statusHint[r.status]}</p>
          {r.status === 'rejected' && r.rejectReason ? (
            <p className={s.muted}>{fmt(d.rejectedReason, { text: r.rejectReason })}</p>
          ) : null}
          {r.fault ? <p className={s.muted}>{d.fault[r.fault]}</p> : null}
          {r.returnShippingP > 0 ? (
            <p className={s.muted}>
              {fmt(d.shipping, { amount: formatPrice(r.returnShippingP, lang) })}
            </p>
          ) : null}
        </div>
      </CardBox>

      <CardBox title={d.itemsTitle}>
        <ul className={s.items}>
          {r.items.map((it) => (
            <li key={it.orderItemId}>
              <span>{it.titleSnapshot}</span>
              {it.optionsText ? <span className={s.muted}> · {it.optionsText}</span> : null}
              <span className={s.muted}>
                {d.qty}: {localizeDigits(it.qty, lang)} · {d.reasons[it.reason]}
                {it.note ? ` · ${it.note}` : ''}
              </span>
            </li>
          ))}
        </ul>
      </CardBox>

      {r.refunds.length > 0 ? (
        <CardBox title={d.refundsTitle}>
          <ul className={s.items}>
            {r.refunds.map((f) => (
              <li key={f.id}>
                <span>{formatPrice(f.amountP, lang)}</span>
                <span className={s.muted}>
                  {d.refundMethod[f.method]} · {d.refundStatus[f.status]}
                </span>
              </li>
            ))}
          </ul>
        </CardBox>
      ) : null}
    </div>
  );
}
