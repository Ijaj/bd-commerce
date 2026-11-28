'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, CardBox, Icon, useToast } from '~/components/ui';
import { DiscountList } from '~/features/promotions/DiscountList';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice } from '~/lib/format';
import { type PlacedOrder, recallPlaced } from './errors';
import { etaText } from './eta';
import s from './Success.module.css';

/**
 * Thank-you page. Logged-in customers get the order from the API (`server`); a guest cannot, so
 * the numbers come from the short-lived sessionStorage entry written when the order was placed.
 * Without either (a stale link, another browser) it falls back to a tracking prompt.
 */
export function SuccessView({
  lang,
  orderNo,
  server,
  loggedIn,
}: {
  lang: Lang;
  orderNo: string;
  server: PlacedOrder | null;
  loggedIn: boolean;
}) {
  const d = dict(lang).checkout.success;
  const [order, setOrder] = useState<PlacedOrder | null>(server);
  const [checked, setChecked] = useState(server !== null);
  const toast = useToast();

  useEffect(() => {
    if (!server) setOrder(recallPlaced(orderNo));
    setChecked(true);
  }, [server, orderNo]);

  if (!checked) return <div className={s.page} aria-busy="true" />;

  if (!order) {
    return (
      <div className={s.page}>
        <CardBox>
          <div className={s.empty}>
            <h1 className={s.title}>{d.unknownTitle}</h1>
            <p className={s.lead}>{d.unknownBody}</p>
            <div className={s.actions}>
              <Button
                variant="primary"
                href={`${href(lang, '/track')}?order=${encodeURIComponent(orderNo)}`}
              >
                {d.trackLink}
              </Button>
              {loggedIn ? (
                <Button variant="outline" href={href(lang, '/account/orders')}>
                  {d.myOrders}
                </Button>
              ) : null}
            </div>
          </div>
        </CardBox>
      </div>
    );
  }

  const eta =
    order.etaMinDays !== null && order.etaMaxDays !== null
      ? etaText(lang, order.etaMinDays, order.etaMaxDays)
      : null;

  async function copyNo() {
    try {
      await navigator.clipboard.writeText(order?.orderNo ?? '');
      toast.show(d.copied, { tone: 'success' });
    } catch {
      // clipboard blocked: the number is on screen anyway
    }
  }

  const timeline: { key: string; state: 'done' | 'now' | 'todo'; title: string; sub: string }[] = [
    { key: 'placed', state: 'done', title: d.tlPlaced, sub: d.intro },
    { key: 'confirm', state: 'now', title: d.tlConfirm, sub: d.step1 },
    { key: 'way', state: 'todo', title: d.tlWay, sub: eta ? `${d.step2} ${eta}` : d.step2 },
    {
      key: 'pay',
      state: 'todo',
      title: d.codDue,
      sub: fmt(d.step3, { amt: formatPrice(order.codDueP, lang) }),
    },
  ];

  return (
    <div className={s.page}>
      <CardBox pad={false} className={s.success}>
        <div className={s.confetti} aria-hidden="true">
          {CONFETTI.map(([left, delay, dx]) => (
            <i
              key={left}
              style={
                {
                  left: `${left}%`,
                  animationDelay: `${delay}ms`,
                  '--dx': `${dx}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <svg className={s.okmark} viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="45" />
          <path d="m28 49 14 14 27-30" />
        </svg>
        <h1 className={s.title} role="status">
          {d.title}
        </h1>
        <p className={s.lead}>{d.intro}</p>
        <span className={s.orderNum}>
          <span className="sr-only">{d.orderNo}: </span>
          <span>{order.orderNo}</span>
          <button type="button" className={s.copy} aria-label={d.copyNo} onClick={copyNo}>
            <Icon name="copy" size={16} />
          </button>
        </span>
        {loggedIn ? null : <p className={s.muted}>{d.saveNumber}</p>}
        <div className={s.actions}>
          <Button
            variant="primary"
            href={
              loggedIn
                ? href(lang, `/account/orders/${order.orderNo}`)
                : `${href(lang, '/track')}?order=${encodeURIComponent(order.orderNo)}`
            }
            iconLeft={<Icon name="pkg" size={18} />}
          >
            {d.track}
          </Button>
          <Button variant="outline" href={href(lang, '/')}>
            {d.continue}
          </Button>
        </div>
      </CardBox>

      <CardBox title={d.next} pad={false}>
        <div style={{ padding: 'var(--bdc-space-4)' }}>
          <ol className={s.tl}>
            {timeline.map((x) => (
              <li
                key={x.key}
                className={`${s.tlItem} ${x.state === 'done' ? s.tlDone : x.state === 'now' ? s.tlNow : s.tlTodo}`}
              >
                <span className={s.dot} aria-hidden="true">
                  <Icon
                    name={
                      x.state === 'done'
                        ? 'check'
                        : x.key === 'way'
                          ? 'truck'
                          : x.key === 'pay'
                            ? 'cash'
                            : 'phone'
                    }
                    size={15}
                  />
                </span>
                <div>
                  <p className={s.tlT}>{x.title}</p>
                  <p className={s.tlS}>{x.sub}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </CardBox>

      <CardBox title={d.summary} aside={<span className={s.muted}>{dict(lang).checkout.cod}</span>}>
        <dl className={s.facts}>
          <div className={s.fact}>
            <dt>{d.total}</dt>
            <dd>{formatPrice(order.grandTotalP, lang)}</dd>
          </div>
          <div className={s.fact}>
            <dt>{d.codDue}</dt>
            <dd>{formatPrice(order.codDueP, lang)}</dd>
          </div>
          {eta ? (
            <div className={s.fact}>
              <dt>{d.eta}</dt>
              <dd>{eta}</dd>
            </div>
          ) : null}
        </dl>
        <DiscountList rows={order.discounts ?? []} lang={lang} />
      </CardBox>

      {loggedIn ? null : (
        <p className={s.muted}>
          {d.guestHint}{' '}
          <Link className={s.link} href={href(lang, '/signup')}>
            {d.signup}
          </Link>
        </p>
      )}
    </div>
  );
}

/** [left %, delay ms, drift px] of the 16 confetti pieces (static: the burst plays once). */
const CONFETTI: [number, number, number][] = [
  [8, 0, 40],
  [16, 120, -30],
  [24, 60, 50],
  [33, 200, -20],
  [41, 40, 30],
  [50, 160, -40],
  [58, 90, 20],
  [66, 10, -50],
  [74, 140, 40],
  [82, 70, -30],
  [90, 180, 20],
  [12, 260, 30],
  [46, 300, -20],
  [70, 240, 50],
  [95, 120, -40],
  [4, 200, 20],
];
