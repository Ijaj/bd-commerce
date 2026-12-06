'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon, type IconName } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { href, stripLang } from '~/i18n/routing';
import u from './ui.module.css';

type Item = { key: keyof ReturnType<typeof labels>; path: string; icon: IconName; match: RegExp };

const ITEMS: Item[] = [
  { key: 'dashboard', path: '/account', icon: 'home', match: /^\/account\/?$/ },
  { key: 'orders', path: '/account/orders', icon: 'package', match: /^\/account\/orders/ },
  { key: 'returns', path: '/account/returns', icon: 'return', match: /^\/account\/returns/ },
  { key: 'coupons', path: '/account/coupons', icon: 'tag', match: /^\/account\/coupons/ },
  {
    key: 'addresses',
    path: '/account/addresses',
    icon: 'location',
    match: /^\/account\/addresses/,
  },
  { key: 'wishlist', path: '/wishlist', icon: 'heart', match: /^\/wishlist/ },
  { key: 'affiliate', path: '/account/affiliate', icon: 'sparkle', match: /^\/account\/affiliate/ },
  { key: 'profile', path: '/account/profile', icon: 'user', match: /^\/account\/profile/ },
];

function labels(lang: Lang) {
  return dict(lang).v2.account.nav;
}

/** Account side nav: sticky card on desktop, scrollable pill row on phones. */
export function AccountNav({
  lang,
  name,
  phone,
}: {
  lang: Lang;
  name: string;
  phone: string | null;
}) {
  const path = stripLang(usePathname() ?? '/');
  const t = labels(lang);
  return (
    <nav className={u.nav} aria-label={t.label}>
      <div className={u.navUser}>
        <span className={u.avatar} aria-hidden="true">
          {(name.trim()[0] ?? '?').toUpperCase()}
        </span>
        <span>
          <b>{name}</b>
          <br />
          {phone ? <span className={u.muted}>{phone}</span> : null}
        </span>
      </div>
      {ITEMS.map((it) => {
        const on = it.match.test(path);
        return (
          <Link
            key={it.key}
            href={href(lang, it.path)}
            className={`${u.navLink} ${on ? u.navOn : ''}`}
            aria-current={on ? 'page' : undefined}
          >
            <Icon name={it.icon} size={18} />
            {t[it.key]}
          </Link>
        );
      })}
    </nav>
  );
}

/** Home > My account > current section. Deeper pages (order detail) keep the section link. */
export function AccountCrumbs({ lang }: { lang: Lang }) {
  const path = stripLang(usePathname() ?? '/');
  const t = labels(lang);
  const home = dict(lang).v2.account.crumbHome;
  const acc = dict(lang).account.accountTitle;
  const sec = ITEMS.find((i) => i.key !== 'dashboard' && i.match.test(path));
  const parts = path.split('/').filter(Boolean);
  const items: { label: string; href?: string }[] = [{ label: home, href: href(lang, '/') }];
  if (!sec) {
    items.push({ label: acc });
  } else {
    items.push({ label: acc, href: href(lang, '/account') });
    const deeper = sec.path.startsWith('/account') && parts.length > 2;
    items.push(deeper ? { label: t[sec.key], href: href(lang, sec.path) } : { label: t[sec.key] });
    if (deeper) items.push({ label: decodeURIComponent(parts[parts.length - 1] ?? '') });
  }
  return <Breadcrumb lang={lang} items={items} />;
}
