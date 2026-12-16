'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '~/components/Icon';
import { Img, tintFor } from '~/components/Img';
import { toast } from '~/components/v2/toast';
import u from '~/features/account/ui.module.css';
import { DiscountList } from '~/features/promotions/DiscountList';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import s from './checkout.module.css';
import { type PlacedOrder, recallPlaced } from './errors';
import { etaText } from './eta';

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
  const v = dict(lang).v2.cart;
  const [order, setOrder] = useState<PlacedOrder | null>(server);
  const [checked, setChecked] = useState(server !== null);

  useEffect(() => {
    if (!server) setOrder(recallPlaced(orderNo));
    setChecked(true);
  }, [server, orderNo]);

  if (!checked) return <div className={`bdc-wrap ${s.page}`} aria-busy="true" />;

  if (!order) {
    return (
      <div className={`bdc-wrap ${s.page}`}>
        <div className={s.done}>
          <div className={s.hero}>
            <h1>{d.unknownTitle}</h1>
            <p>{d.unknownBody}</p>
            <div className={s.actions}>
              <Link
                className="bdc-btn bdc-btn--primary"
                href={`${href(lang, '/track')}?order=${encodeURIComponent(orderNo)}`}
              >
                {d.trackLink}
              </Link>
              {loggedIn ? (
                <Link className="bdc-btn" href={href(lang, '/account/orders')}>
                  {d.myOrders}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const eta =
    order.etaMinDays !== null && order.etaMaxDays !== null
      ? etaText(lang, order.etaMinDays, order.etaMaxDays)
      : null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(order?.orderNo ?? '');
      toast({ tone: 'ok', message: v.copied });
    } catch {
      // clipboard blocked: the number is on screen anyway
    }
  }

  return (
    <div className={`bdc-wrap ${s.page}`}>
      <div className={s.done}>
        <section className={s.hero}>
          <div className={s.confetti} aria-hidden="true">
            {CONFETTI.map((c) => (
              <i
                key={c.left}
                style={
                  { left: c.left, animationDelay: c.delay, '--dx': c.dx } as React.CSSProperties
                }
              />
            ))}
          </div>
          <svg className={s.okmark} viewBox="0 0 96 96" aria-hidden="true">
            <circle cx="48" cy="48" r="45" />
            <path d="M30 49l12 12 24-26" />
          </svg>
          <h1 role="status">{d.title}</h1>
          <p>{d.intro}</p>
          <span className={s.ordernum}>
            <span>{order.orderNo}</span>
            <button type="button" className={s.copy} aria-label={v.copyOrder} onClick={copy}>
              <Icon name="copy" size={16} className="bdc-ic bdc-ic--sm" />
            </button>
          </span>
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
          {loggedIn ? null : <p>{d.saveNumber}</p>}
          <div className={s.actions}>
            <Link
              className="bdc-btn bdc-btn--primary"
              href={
                loggedIn
                  ? href(lang, `/account/orders/${order.orderNo}`)
                  : `${href(lang, '/track')}?order=${encodeURIComponent(order.orderNo)}`
              }
            >
              <Icon name="package" size={16} className="bdc-ic bdc-ic--sm" />
              {d.track}
            </Link>
            <Link className="bdc-btn" href={href(lang, '/')}>
              {d.continue}
            </Link>
          </div>
        </section>

        {order.items && order.items.length > 0 ? (
          <section className={s.box} aria-labelledby="co-items">
            <h2 id="co-items" className={s.boxTitle}>
              {d.items}
            </h2>
            <ul className={s.items}>
              {order.items.map((it) => {
                const opts = pick(lang, it.options ?? '', it.optionsBn);
                return (
                  <li key={`${it.slug}:${it.options ?? ''}`} className={s.item}>
                    <Link
                      className={s.itemThumb}
                      href={href(lang, `/p/${it.slug}`)}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <Img image={it.image} sizes="64px" alt="" tint={tintFor(it.slug)} />
                    </Link>
                    <div className={s.itemInfo}>
                      <Link className={s.itemName} href={href(lang, `/p/${it.slug}`)}>
                        {pick(lang, it.title, it.titleBn)}
                      </Link>
                      {opts ? <span className={s.itemSub}>{opts}</span> : null}
                      <span className={s.itemSub}>
                        {fmt(d.qtyX, { n: localizeDigits(it.qty, lang) })}
                      </span>
                    </div>
                    <b className={s.itemTotal}>{formatPrice(it.lineTotalP, lang)}</b>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <DiscountList rows={order.discounts ?? []} lang={lang} />

        <section className={s.box} aria-labelledby="co-next">
          <h2 id="co-next" className={s.boxTitle}>
            {d.next}
          </h2>
          <ol className={s.tl}>
            <li className={`${s.tlItem} ${s.tlDone}`}>
              <span className={s.tlDot}>
                <Icon name="check" size={18} className="bdc-ic" />
              </span>
              <div>
                <p className={s.tlT}>{v.tlPlaced}</p>
                <p className={s.tlS}>{d.step1}</p>
              </div>
            </li>
            <li className={`${s.tlItem} ${s.tlNow}`}>
              <span className={s.tlDot}>
                <Icon name="phone-call" size={18} className="bdc-ic" />
              </span>
              <div>
                <p className={s.tlT}>{v.tlConfirm}</p>
                <p className={s.tlS}>{v.tlConfirmSub}</p>
              </div>
            </li>
            <li className={s.tlItem}>
              <span className={s.tlDot}>
                <Icon name="truck" size={18} className="bdc-ic" />
              </span>
              <div>
                <p className={s.tlT}>{v.tlWay}</p>
                <p className={s.tlS}>{eta ? `${d.eta}: ${eta}` : d.step2}</p>
              </div>
            </li>
            <li className={s.tlItem}>
              <span className={s.tlDot}>
                <Icon name="cod" size={18} className="bdc-ic" />
              </span>
              <div>
                <p className={s.tlT}>{v.tlPay}</p>
                <p className={s.tlS}>
                  {fmt(v.tlPaySub, { amt: formatPrice(order.codDueP, lang) })}
                </p>
              </div>
            </li>
          </ol>
        </section>

        {loggedIn ? null : (
          <p className={s.accCta}>
            {d.guestHint}{' '}
            <Link className={u.link} href={href(lang, '/signup')}>
              {d.signup}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

const CONFETTI = [
  { left: '8%', delay: '0ms', dx: '40px' },
  { left: '16%', delay: '120ms', dx: '-30px' },
  { left: '24%', delay: '60ms', dx: '50px' },
  { left: '32%', delay: '200ms', dx: '-40px' },
  { left: '40%', delay: '30ms', dx: '30px' },
  { left: '50%', delay: '160ms', dx: '-50px' },
  { left: '58%', delay: '90ms', dx: '40px' },
  { left: '66%', delay: '240ms', dx: '-30px' },
  { left: '74%', delay: '20ms', dx: '50px' },
  { left: '82%', delay: '140ms', dx: '-40px' },
  { left: '90%', delay: '70ms', dx: '30px' },
  { left: '96%', delay: '180ms', dx: '-20px' },
];
