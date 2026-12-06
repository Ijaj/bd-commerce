import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import u from './ui.module.css';

/** Split auth layout: brand panel on desktop, single column on phones. `tab` shows the Log in / Sign up switch. */
export function AuthShell({
  lang,
  tab,
  qs = '',
  title,
  sub,
  children,
  footer,
}: {
  lang: Lang;
  tab?: 'login' | 'signup';
  qs?: string;
  title: string;
  sub?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = dict(lang).v2.account.auth;
  const perks = [
    { icon: 'package' as const, text: t.perkTrack },
    { icon: 'tag' as const, text: t.perkCoupons },
    { icon: 'sparkle' as const, text: t.perkRefer },
  ];
  return (
    <div className={`bdc-wrap ${u.page}`}>
      <div className={u.auth}>
        <aside className={u.authBrand}>
          <div>
            <h2 className={u.authBrandH}>{t.brandTitle}</h2>
            <div className={u.authPerks}>
              {perks.map((p) => (
                <span key={p.text} className={u.authPerk}>
                  <span>
                    <Icon name={p.icon} size={20} />
                  </span>
                  {p.text}
                </span>
              ))}
            </div>
          </div>
          <p className={u.authNote}>{t.brandNote}</p>
        </aside>
        <div className={u.authForm}>
          <div className={u.authCard}>
            {tab ? (
              <div className={u.authTabs}>
                <Link
                  href={`${href(lang, '/login')}${qs}`}
                  className={`${u.authTab} ${tab === 'login' ? u.authTabOn : ''}`}
                  aria-current={tab === 'login' ? 'page' : undefined}
                >
                  {t.tabLogin}
                </Link>
                <Link
                  href={`${href(lang, '/signup')}${qs}`}
                  className={`${u.authTab} ${tab === 'signup' ? u.authTabOn : ''}`}
                  aria-current={tab === 'signup' ? 'page' : undefined}
                >
                  {t.tabSignup}
                </Link>
              </div>
            ) : null}
            <div className={u.head}>
              <h1 className={u.title}>{title}</h1>
              {sub ? <p className={u.sub}>{sub}</p> : null}
            </div>
            {children}
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
