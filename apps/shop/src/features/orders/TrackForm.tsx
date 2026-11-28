'use client';
import { toEnDigits } from '@bdc/i18n';
import Link from 'next/link';
import { useState } from 'react';
import { Button, CardBox, Icon, PageHead } from '~/components/ui';
import { Field, Notice } from '~/features/account/Field';
import { call, normalizePhone } from '~/features/account/lib';
import { orderTone, StatusPill } from '~/features/account/StatusPill';
import { retryMinutes } from '~/features/checkout/errors';
import { etaText } from '~/features/checkout/eta';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { browserApi } from '~/lib/api-browser';
import { formatPrice, localizeDigits } from '~/lib/format';
import { CancelOrder } from './CancelOrder';
import { formatDateTime } from './format';
import s from './orders.module.css';
import { ShipmentCards } from './ShipmentCards';
import { Timeline } from './Timeline';
import type { OrderTrack } from './types';

/** Guest order tracking: order number + the phone it was placed with. Shows the status timeline only. */
export function TrackForm({
  lang,
  initialOrderNo = '',
  loggedIn = false,
}: {
  lang: Lang;
  initialOrderNo?: string;
  loggedIn?: boolean;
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
    const at = progressIndex(t.status);
    return (
      <div className={`${s.trackWrap} ${s.trackWide}`}>
        <PageHead
          title={fmt(d.orderTitle, { no: localizeDigits(t.orderNo, lang) })}
          sub={fmt(d.trackPhoneOn, { phone: t.maskedPhone })}
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setResult(null);
                setCancelled(false);
              }}
            >
              {d.trackAgain}
            </Button>
          }
        />
        <div className={s.trackGrid}>
          <div className={s.stack}>
            <CardBox>
              <div className={s.stack}>
                <div className={s.between}>
                  <StatusPill tone={orderTone(t.status)}>{d.status[t.status]}</StatusPill>
                  {t.status === 'processing' ? (
                    <span className={s.muted}>
                      {fmt(d.eta, { range: etaText(lang, t.etaMinDays, t.etaMaxDays) })}
                    </span>
                  ) : null}
                </div>
                {at > 0 ? (
                  <ol className={s.hstep} aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <li
                        key={i}
                        className={i < at ? s.stepDone : i === at ? s.stepNow : undefined}
                      />
                    ))}
                  </ol>
                ) : null}
                {t.status === 'delivery_failed' ? <p className={s.muted}>{d.failedNote}</p> : null}
                {t.status === 'failed' ? <p className={s.muted}>{d.failedFinal}</p> : null}
                {t.status === 'on_hold' ? <p className={s.muted}>{d.holdNote}</p> : null}
                {t.status === 'cancelled' && cancelled ? (
                  <Notice kind="ok">{d.cancelDone}</Notice>
                ) : null}
              </div>
            </CardBox>
            <CardBox title={d.timeline}>
              <Timeline lang={lang} steps={t.timeline} />
            </CardBox>
            <ShipmentCards lang={lang} shipments={t.shipments} />
          </div>
          <div className={s.stack}>
            <CardBox title={d.trackTotal}>
              <dl className={s.facts}>
                <div className={s.row}>
                  <dt>{d.trackPlaced}</dt>
                  <dd>{formatDateTime(t.placedAt, lang)}</dd>
                </div>
                <div className={s.row}>
                  <dt>{d.trackItems}</dt>
                  <dd>{localizeDigits(t.itemCount, lang)}</dd>
                </div>
                <div className={`${s.row} ${s.totalRow}`}>
                  <dt>{d.trackTotal}</dt>
                  <dd>{formatPrice(t.grandTotalP, lang)}</dd>
                </div>
              </dl>
            </CardBox>
            {t.canCancel ? (
              <CancelOrder
                lang={lang}
                orderNo={t.orderNo}
                phone={usedPhone}
                onCancelled={(next) => {
                  setCancelled(true);
                  setResult(next);
                }}
              />
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.trackWrap}>
      <PageHead title={d.trackTitle} sub={d.trackIntro} />
      <CardBox>
        <form className={s.form} onSubmit={submit} noValidate>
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
          <Button
            type="submit"
            variant="primary"
            size="lg"
            block
            disabled={busy}
            iconLeft={<Icon name="search" size={18} />}
          >
            {busy ? d.trackSearching : d.trackButton}
          </Button>
        </form>
      </CardBox>
      {loggedIn ? null : (
        <p className={s.muted}>
          {d.trackLoginHint}{' '}
          <Link className={s.inlineLink} href={href(lang, '/login')}>
            {d.trackLogin}
          </Link>
        </p>
      )}
    </div>
  );
}

/** How many of the five progress bars are complete: 0 hides the bar (cancelled / failed). */
function progressIndex(status: string): number {
  switch (status) {
    case 'pending_payment':
    case 'processing':
    case 'on_hold':
      return 1;
    case 'partially_shipped':
      return 2;
    case 'shipped':
      return 3;
    case 'delivered':
    case 'completed':
      return 5;
    default:
      return 0;
  }
}
