'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '~/components/Icon';
import { useSession } from '~/features/account/session';
import { CartCount } from '~/features/cart/CartCount';
import { openMenu } from '~/features/shell/menu';
import { dict, type Lang } from '~/i18n';
import { href, stripLang } from '~/i18n/routing';
import s from './BottomNav.module.css';

const ITEMS: {
  key: 'home' | 'categories' | 'offers' | 'cart' | 'account';
  path: string;
  icon: IconName;
  match: RegExp;
}[] = [
  { key: 'home', path: '/', icon: 'home', match: /^\/$/ },
  { key: 'categories', path: '/categories', icon: 'grid', match: /^\/(categories|c)(\/|$)/ },
  { key: 'offers', path: '/offers', icon: 'tag', match: /^\/offers(\/|$)/ },
  { key: 'cart', path: '/cart', icon: 'cart', match: /^\/cart(\/|$)/ },
  {
    key: 'account',
    path: '/account',
    icon: 'user',
    match: /^\/(account|login|signup|reset|wishlist)(\/|$)/,
  },
];

/**
 * Mobile/tablet bottom nav (visible < 1100 px). "Categories" opens the menu drawer (the link still works without JS).
 * Hidden while a page shows its own sticky bottom bar (`body[data-bdc-sticky]`).
 */
export function BottomNav({ lang }: { lang: Lang }) {
  const path = stripLang(usePathname());
  const d = dict(lang);
  const { me } = useSession();
  return (
    <nav className={`${s.bnav} bdc-mob`} aria-label={d.v2.shell.primary}>
      {ITEMS.map((it) => {
        const on = it.match.test(path);
        return (
          <Link
            key={it.key}
            href={href(lang, it.path)}
            className={on ? s.on : undefined}
            aria-current={on ? 'page' : undefined}
            onClick={
              it.key === 'categories'
                ? (e) => {
                    e.preventDefault();
                    openMenu();
                  }
                : undefined
            }
          >
            <Icon name={it.icon} size={22} />
            <span>{it.key === 'account' && !me ? d.shell.login : d.nav[it.key]}</span>
            {it.key === 'cart' ? <CartCount lang={lang} /> : null}
          </Link>
        );
      })}
    </nav>
  );
}
