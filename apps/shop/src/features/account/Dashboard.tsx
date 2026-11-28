import Link from 'next/link';
import { Button, CardBox, Icon, type IconName, PageHead } from '~/components/ui';
import { OrderRow } from '~/features/orders/OrderRow';
import type { OrderList } from '~/features/orders/types';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { localizeDigits } from '~/lib/format';
import type { Me } from '~/lib/types';
import s from './Dashboard.module.css';
import { LogoutButton } from './LogoutButton';
import { PasswordForm } from './PasswordForm';
import { ProfileForm } from './ProfileForm';
import { shellText } from './shell-strings';

type Tile = {
  path: string;
  icon: IconName;
  tint: string;
  title: string;
  hint: string;
  value?: string;
};

/** /account home: greeting, shortcut tiles, the latest orders, then profile + password. */
export function Dashboard({ lang, me, orders }: { lang: Lang; me: Me; orders: OrderList | null }) {
  const d = dict(lang);
  const t = shellText(lang);
  const recent = orders?.items.slice(0, 3) ?? [];
  const member = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  }).format(new Date(me.createdAt));
  const tiles: Tile[] = [
    {
      path: '/account/orders',
      icon: 'pkg',
      tint: 'indigo',
      title: t.ordersStat,
      hint: d.account.ordersHint,
      value: orders ? localizeDigits(orders.total, lang) : undefined,
    },
    {
      path: '/account/returns',
      icon: 'undo',
      tint: 'rose',
      title: d.returns.accountTile,
      hint: d.returns.accountTileHint,
    },
    {
      path: '/account/coupons',
      icon: 'tag',
      tint: 'teal',
      title: d.promos.wallet.accountTile,
      hint: d.promos.wallet.accountTileHint,
    },
    {
      path: '/account/affiliate',
      icon: 'star',
      tint: 'amber',
      title: d.affiliate.accountTile,
      hint: d.affiliate.accountTileHint,
    },
  ];
  return (
    <>
      <PageHead
        title={fmt(d.account.hello, { name: me.name })}
        sub={fmt(t.memberSince, { date: member })}
        actions={<LogoutButton lang={lang} />}
      />
      <div className={s.stats}>
        {tiles.map((x) => (
          <Link key={x.path} className={`${s.stat} ${s[x.tint]}`} href={href(lang, x.path)}>
            <span className={s.statIcon}>
              <Icon name={x.icon} size={20} />
            </span>
            {x.value ? <span className={s.statValue}>{x.value}</span> : null}
            <span className={s.statLabel}>{x.title}</span>
            <span className={s.statHint}>{x.hint}</span>
          </Link>
        ))}
      </div>

      {orders ? (
        <CardBox
          title={t.recentOrders}
          pad={false}
          aside={
            <Button
              variant="soft"
              size="sm"
              href={href(lang, '/account/orders')}
              iconRight={<Icon name="arrowR" size={16} />}
            >
              {t.allOrders}
            </Button>
          }
        >
          {recent.length === 0 ? (
            <p className={s.empty}>{t.noOrders}</p>
          ) : (
            <ul className={s.orders}>
              {recent.map((o) => (
                <li key={o.orderNo}>
                  <OrderRow lang={lang} o={o} />
                </li>
              ))}
            </ul>
          )}
        </CardBox>
      ) : null}

      <div className={s.forms} id="profile">
        <CardBox title={d.account.profile}>
          <ProfileForm lang={lang} me={me} />
        </CardBox>
        <CardBox title={d.account.passwordSection}>
          <PasswordForm lang={lang} />
        </CardBox>
      </div>
    </>
  );
}
