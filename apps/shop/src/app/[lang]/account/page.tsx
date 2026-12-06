import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon, type IconName } from '~/components/Icon';
import { LogoutButton } from '~/features/account/LogoutButton';
import { ReferralCard } from '~/features/account/ReferralCard';
import { SessionSeed } from '~/features/account/SessionSeed';
import { requireCustomer } from '~/features/account/server';
import u from '~/features/account/ui.module.css';
import { buildLink } from '~/features/affiliate/logic';
import { OrderRow } from '~/features/orders/OrderRow';
import { FILTER_STATUSES } from '~/features/orders/status';
import { dict, fmt } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { serverApi } from '~/lib/api';
import { SITE_URL } from '~/lib/env';
import { formatPrice, localizeDigits } from '~/lib/format';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).account.accountTitle,
    alternates: alternatesFor(lang, '/account'),
    robots: { index: false, follow: false },
  };
}

const OPEN_RETURN = ['requested', 'approved', 'pickup_booked', 'received', 'inspected'];

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang).account;
  const t = dict(lang).v2.account;
  const { me, cookie } = await requireCustomer(lang, '/account');
  const api = serverApi({ cookie });
  const [orders, returns, coupons, aff, stats] = await Promise.all([
    api.GET('/v1/customer/orders', { params: { query: { limit: 50 } } }),
    api.GET('/v1/customer/returns', { params: { query: { page: 1 } } }),
    api.GET('/v1/customer/coupons'),
    api.GET('/v1/customer/affiliate'),
    api.GET('/v1/customer/affiliate/stats'),
  ]);

  const orderItems = orders.response.ok && orders.data ? orders.data.items : [];
  const orderTotal = orders.response.ok && orders.data ? orders.data.total : 0;
  const onTheWay = orderItems.filter((o) => FILTER_STATUSES.way.includes(o.status)).length;
  const openReturns =
    returns.response.ok && returns.data
      ? returns.data.items.filter((r) => OPEN_RETURN.includes(r.status)).length
      : 0;
  const returnTotal = returns.response.ok && returns.data ? returns.data.total : 0;
  const couponItems = coupons.response.ok && coupons.data ? coupons.data.items : [];
  const usable = couponItems.filter((c) => c.state === 'usable');
  const affMe = aff.response.ok ? aff.data : undefined;
  const st = stats.response.ok ? stats.data : undefined;
  const earnedP = st ? st.totals.paidP + st.totals.balanceP : 0;
  const n = (v: number) => localizeDigits(v, lang);
  const member = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  }).format(new Date(me.createdAt));

  const tiles: {
    path: string;
    icon: IconName;
    tint: string;
    v: string;
    l: string;
  }[] = [
    {
      path: '/account/orders',
      icon: 'package',
      tint: 'indigo',
      v: n(orderTotal),
      l: onTheWay > 0 ? fmt(t.dash.statOnTheWay, { n: n(onTheWay) }) : t.dash.statOrders,
    },
    {
      path: '/account/returns',
      icon: 'return',
      tint: 'rose',
      v: n(openReturns || returnTotal),
      l: openReturns > 0 ? t.dash.statReturnsOpen : t.dash.statReturns,
    },
    {
      path: '/account/coupons',
      icon: 'tag',
      tint: 'teal',
      v: n(usable.length),
      l: t.dash.statCoupons,
    },
    {
      path: '/account/affiliate',
      icon: 'sparkle',
      tint: 'amber',
      v: formatPrice(earnedP, lang),
      l: t.dash.statEarnings,
    },
  ];

  // C106: the referral card is for joined affiliates only; others see nothing here.
  const showReferral = affMe?.joined === true && affMe.programEnabled !== false;
  const refLink = affMe?.joined && affMe.code ? buildLink('/', SITE_URL, affMe.code) : null;

  return (
    <>
      <SessionSeed me={me} />
      <div className={`${u.row} ${u.between} ${u.wrapRow}`}>
        <div className={u.row}>
          <span className={`${u.avatar} ${u.mobOnly}`} aria-hidden="true">
            {(me.name.trim()[0] ?? '?').toUpperCase()}
          </span>
          <div className={u.head}>
            <h1 className={u.title}>{fmt(d.hello, { name: me.name })}</h1>
            <p className={u.sub}>{fmt(t.dash.member, { date: member })}</p>
          </div>
        </div>
        <LogoutButton lang={lang} />
      </div>

      <div className={u.stats}>
        {tiles.map((x) => (
          <Link key={x.path} className={`${u.stat} bdc-tint-${x.tint}`} href={href(lang, x.path)}>
            <span className={u.statIcon}>
              <Icon name={x.icon} size={20} />
            </span>
            <span className={u.statV}>{x.v}</span>
            <span className={u.statL}>{x.l}</span>
          </Link>
        ))}
      </div>

      <section className={u.cardBox} aria-labelledby="acc-recent">
        <div className={u.cardH}>
          <h2 id="acc-recent" className={u.h3}>
            {t.dash.recent}
          </h2>
          <Link className={u.more} href={href(lang, '/account/orders')}>
            {t.dash.allOrders}
            <Icon name="chevron-right" size={16} />
          </Link>
        </div>
        {orderItems.length === 0 ? (
          <div className={u.cardPad}>
            <p>{t.dash.noOrders}</p>
            <p className={u.muted}>{t.dash.noOrdersBody}</p>
          </div>
        ) : (
          orderItems.slice(0, 3).map((o) => <OrderRow key={o.orderNo} lang={lang} o={o} />)
        )}
      </section>

      {showReferral ? (
        <ReferralCard
          lang={lang}
          joinHref={href(lang, '/account/affiliate')}
          link={refLink}
          stats={
            st && affMe?.joined
              ? { clicks: st.totals.clicks, orders: st.totals.orders, paidP: st.totals.paidP }
              : null
          }
        />
      ) : null}

      <div className={u.cta2}>
        <section className={`${u.cardBox} ${u.cardPad} ${u.stack}`} aria-labelledby="acc-wallet">
          <div className={`${u.row} ${u.between}`}>
            <b className={u.b} id="acc-wallet">
              {t.dash.couponWallet}
            </b>
            <Link className={u.more} href={href(lang, '/account/coupons')}>
              {t.dash.viewAll}
            </Link>
          </div>
          {usable.length === 0 ? (
            <>
              <p className={u.muted}>{t.dash.noCoupons}</p>
              <Link className="bdc-btn bdc-btn--soft bdc-btn--sm" href={href(lang, '/offers')}>
                {t.dash.findCoupons}
              </Link>
            </>
          ) : (
            usable.slice(0, 2).map((c) => (
              <div key={c.couponId} className={u.ticket}>
                <div>
                  {c.code ? <span className={u.ticketCode}>{c.code}</span> : null}
                  <p className={u.ticketS}>{c.name}</p>
                </div>
              </div>
            ))
          )}
        </section>
        <section className={`${u.cardBox} ${u.cardPad} ${u.stack}`} aria-labelledby="acc-prof">
          <div className={`${u.row} ${u.between}`}>
            <b className={u.b} id="acc-prof">
              {t.dash.profileSection}
            </b>
            <Link className={u.more} href={href(lang, '/account/profile')}>
              {d.profile}
            </Link>
          </div>
          <p className={u.muted}>
            {me.phone ?? me.email ?? ''}
            {me.phone && me.email ? ` · ${me.email}` : ''}
          </p>
          <Link
            className="bdc-btn bdc-btn--soft bdc-btn--sm"
            href={href(lang, '/account/addresses')}
          >
            {t.dash.addresses}
          </Link>
        </section>
      </div>
    </>
  );
}
