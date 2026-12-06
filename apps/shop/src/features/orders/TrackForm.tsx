'use client';
import { toEnDigits } from '@bdc/i18n';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '~/components/Icon';
import { Field, Notice } from '~/features/account/Field';
import { call, normalizePhone } from '~/features/account/lib';
import { StatusChip } from '~/features/account/StatusChip';
import u from '~/features/account/ui.module.css';
import { retryMinutes } from '~/features/checkout/errors';
import { etaText } from '~/features/checkout/eta';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { browserApi } from '~/lib/api-browser';
import { formatPrice, localizeDigits } from '~/lib/format';
import { telHref, whatsappHref } from '~/lib/site';
import type { ShopContact } from '~/lib/types';
import { CancelOrder } from './CancelOrder';
import { formatDateTime } from './format';
import s from './orders.module.css';
import { ShipmentCards } from './ShipmentCards';
import { progressStep } from './status';
import { Timeline } from './Timeline';
import type { OrderTrack } from './types';

/** Guest order tracking: order number + the phone it was placed with. Shows the status timeline only. */
export function TrackForm({
  lang,
  initialOrderNo = '',
  loggedIn = false,
  contact,
}: {
  lang: Lang;
  initialOrderNo?: string;
  loggedIn?: boolean;
  contact?: ShopContact;
}) {
  const d = dict(lang).orders;
  const [orderNo, setOrderNo] = useState(initialOrderNo);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ orderNo?: string; phone?: string }>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [result, setResult] = useState<OrderTrack | null>(null);
  // The phone that matched, kept so a cancel can repeat the same proof.
  const [usedPhone, setUsedPhone] = useState('');
  const [cancelled, setCancelled] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const no = toEnDigits(orderNo).trim().toUpperCase();
    const p = normalizePhone(phone);
    const err: typeof errors = {};
    if (no.length < 3) err.orderNo = d.trackOrderNoRequired;
    if (!p) err.phone = d.trackPhoneRequired;
    setErrors(err);
    setProblem(null);
    if (!p || err.orderNo) return;

    setBusy(true);
    const r = await call<OrderTrack>(
      browserApi.POST('/v1/public/track', { body: { orderNo: no, phone: p } }),
    );
    setBusy(false);
    if (r.ok) {
      setUsedPhone(p);
      setResult(r.data);
      return;
    }
    if (r.status === 404) setProblem(d.trackNotFound);
    else if (r.status === 429) {
      setProblem(
        r.retryAfterSec
          ? fmt(d.trackTooManyIn, { m: localizeDigits(retryMinutes(r.retryAfterSec), lang) })
          : d.trackTooMany,
      );
    } else setProblem(d.trackError);
  }

  if (result) {
    const t = result;
    const prog = progressStep(t.status);
    const dt = dict(lang).v2.account.track;
    const wa = whatsappHref(contact, t.orderNo);
    const call = telHref(contact?.hotline ?? '');
    return (
      <div className={u.stackLg}>
        <div className={u.head}>
          <h1 className={u.title}>{fmt(d.orderTitle, { no: localizeDigits(t.orderNo, lang) })}</h1>
          <p className={u.sub}>
            {fmt(dt.sub, {
              no: localizeDigits(t.orderNo, lang),
              date: formatDateTime(t.placedAt, lang),
            })}
          </p>
        </div>
        <div className={u.trackgrid}>
          <div className={u.stack}>
            <section className={`${u.cardBox} ${u.cardPad} ${u.stack}`} aria-labelledby="tr-status">
              <div className={`${u.row} ${u.between} ${u.wrapRow}`}>
                <h2 id="tr-status" className="bdc-sr">
                  {d.timeline}
                </h2>
                <StatusChip lang={lang} status={t.status} />
                {t.status === 'processing' ? (
                  <span className={u.muted}>
                    {fmt(d.eta, { range: etaText(lang, t.etaMinDays, t.etaMaxDays) })}
                  </span>
                ) : null}
              </div>
              <div className={`${u.hstep} ${prog.bad ? u.hstepBad : ''}`} aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={i < prog.done ? u.hDone : i === prog.now ? u.hNow : undefined}
                  />
                ))}
              </div>
              {t.status === 'delivery_failed' ? <p className={u.muted}>{d.failedNote}</p> : null}
              {t.status === 'failed' ? <p className={u.muted}>{d.failedFinal}</p> : null}
              {t.status === 'on_hold' ? <p className={u.muted}>{d.holdNote}</p> : null}
              {t.status === 'cancelled' && cancelled ? (
                <Notice kind="ok">{d.cancelDone}</Notice>
              ) : null}
            </section>
            <ShipmentCards lang={lang} shipments={t.shipments} />
            <section className={u.cardBox}>
              <div className={u.cardH}>
                <h2 className={u.h3}>{dt.timeline}</h2>
              </div>
              <div className={u.cardPad}>
                <Timeline lang={lang} steps={t.timeline} />
              </div>
            </section>
          </div>
          <div className={u.stack}>
            <section className={`${u.cardBox} ${u.summary}`}>
              <h2 className={u.h3}>{dt.itemsCard}</h2>
              <dl className={u.stackSm} style={{ margin: 0 }}>
                <div className={u.sumrow}>
                  <dt>{d.trackPlaced}</dt>
                  <dd>{formatDateTime(t.placedAt, lang)}</dd>
                </div>
                <div className={u.sumrow}>
                  <dt>{d.trackItems}</dt>
                  <dd>{localizeDigits(t.itemCount, lang)}</dd>
                </div>
                <div className={u.sumtotal}>
                  <dt>{d.trackTotal}</dt>
                  <dd>{formatPrice(t.grandTotalP, lang)}</dd>
                </div>
              </dl>
              <p className={u.muted}>{fmt(d.trackPhoneOn, { phone: t.maskedPhone })}</p>
            </section>
            {t.canCancel ? (
              <section className={`${u.cardBox} ${u.cardPad}`}>
                <CancelOrder
                  lang={lang}
                  orderNo={t.orderNo}
                  phone={usedPhone}
                  onCancelled={(next) => {
                    setCancelled(true);
                    setResult(next);
                  }}
                />
              </section>
            ) : null}
            {wa || contact?.hotline ? (
              <section className={`${u.cardBox} ${u.cardPad} ${u.stackSm}`}>
                <b className={u.b}>{dt.helpTitle}</b>
                <div className={`${u.row} ${u.wrapRow}`}>
                  {wa ? (
                    <a
                      className="bdc-btn bdc-btn--accent bdc-btn--sm"
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon name="whatsapp" size={16} />
                      {dt.whatsapp}
                    </a>
                  ) : null}
                  {contact?.hotline ? (
                    <a className="bdc-btn bdc-btn--sm" href={call}>
                      <Icon name="phone-call" size={16} />
                      {fmt(dt.call, { phone: localizeDigits(contact.hotline, lang) })}
                    </a>
                  ) : null}
                </div>
              </section>
            ) : null}
            <div>
              <button
                type="button"
                className="bdc-btn"
                onClick={() => {
                  setResult(null);
                  setCancelled(false);
                }}
              >
                {d.trackAgain}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={u.stack} style={{ maxWidth: 480, marginInline: 'auto', width: '100%' }}>
      <div className={u.head}>
        <h1 className={u.title}>{d.trackTitle}</h1>
        <p className={u.sub}>{d.trackIntro}</p>
      </div>
      <form className={`${u.cardBox} ${u.cardPad} ${s.form}`} onSubmit={submit} noValidate>
        <Field
          label={d.trackOrderNo}
          hint={d.trackOrderNoHint}
          autoComplete="off"
          autoCapitalize="characters"
          value={orderNo}
          error={errors.orderNo}
          onChange={(e) => setOrderNo(e.target.value)}
        />
        <Field
          label={d.trackPhone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          error={errors.phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <button
          type="submit"
          className="bdc-btn bdc-btn--primary bdc-btn--lg bdc-btn--block"
          disabled={busy}
        >
          {busy ? d.trackSearching : d.trackButton}
        </button>
      </form>
      {loggedIn ? null : (
        <p className={u.muted}>
          {d.trackLoginHint}{' '}
          <Link className={u.link} href={href(lang, '/login')}>
            {d.trackLogin}
          </Link>
        </p>
      )}
    </div>
  );
}
