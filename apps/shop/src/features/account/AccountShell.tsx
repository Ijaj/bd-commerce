import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumb } from '~/components/Breadcrumb';
import { cx, Icon, type IconName } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import type { Me } from '~/lib/types';
import s from './AccountShell.module.css';
import { shellText } from './shell-strings';

export type AccountSection =
  | 'dashboard'
  | 'orders'
  | 'returns'
  | 'coupons'
  | 'addresses'
  | 'wishlist'
  | 'affiliate'
  | 'profile';

const ITEMS: { key: AccountSection; path: string; icon: IconName }[] = [
  { key: 'dashboard', path: '/account', icon: 'home' },
  { key: 'orders', path: '/account/orders', icon: 'pkg' },
  { key: 'returns', path: '/account/returns', icon: 'undo' },
  { key: 'coupons', path: '/account/coupons', icon: 'tag' },
  { key: 'addresses', path: '/account/addresses', icon: 'pin' },
  { key: 'wishlist', path: '/wishlist', icon: 'heart' },
  { key: 'affiliate', path: '/account/affiliate', icon: 'star' },
  { key: 'profile', path: '/account#profile', icon: 'user' },
];

const LABEL: Record<AccountSection, keyof ReturnType<typeof shellText>> = {
  dashboard: 'dashboard',
  orders: 'orders',
  returns: 'returns',
  coupons: 'coupons',
  addresses: 'addresses',
  wishlist: 'wishlist',
  affiliate: 'refer',
  profile: 'profile',
};

/**
 * Account pages frame: breadcrumb, side nav (chips on phones, sticky column on desktop) and the content slot.
 * `crumb` is the current page title; `trail` adds a parent crumb between "My account" and it.
 */
export function AccountShell({
  lang,
  me,
  active,
  crumb,
  trail,
  children,
}: {
  lang: Lang;
  me: Me;
  active: AccountSection;
  crumb: string;
  trail?: { label: string; href: string };
  children: ReactNode;
}) {
  const t = shellText(lang);
  const d = dict(lang);
  const items = [
    { label: d.common.home, href: href(lang, '/') },
    ...(active === 'dashboard'
      ? []
      : [{ label: d.account.accountTitle, href: href(lang, '/account') }]),
    ...(trail ? [trail] : []),
    { label: crumb },
  ];
  return (
    <div className={cx('wrap', s.page)}>
      <Breadcrumb lang={lang} items={items} />
      <div className={s.acct}>
        <nav className={s.nav} aria-label={t.nav}>
          <div className={s.user}>
            <span className={s.avatar} aria-hidden="true">
              {me.name.trim().charAt(0).toUpperCase() || '?'}
            </span>
            <span className={s.userText}>
              <b>{me.name}</b>
              {me.phone ? <span>{me.phone}</span> : null}
            </span>
          </div>
          {ITEMS.map((it) => {
            const on = it.key === active;
            return (
              <Link
                key={it.key}
                href={href(lang, it.path)}
                className={cx(s.link, on && s.isOn)}
                aria-current={on ? 'page' : undefined}
              >
                <Icon name={it.icon} size={18} />
                {t[LABEL[it.key]]}
              </Link>
            );
          })}
        </nav>
        <div className={s.content}>{children}</div>
      </div>
    </div>
  );
}
