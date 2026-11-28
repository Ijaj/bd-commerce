import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '~/components/shell/Logo';
import { Icon, type IconName } from '~/components/ui';
import { cx } from '~/components/ui/cx';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import s from './auth.module.css';
import { authText } from './auth-strings';

const PERK_ICONS: IconName[] = ['pkg', 'tag', 'heart'];

/** Brand panel (desktop only) + the form card. `tab` marks which of login/signup is open (omit on reset). */
export function AuthShell({
  lang,
  tab,
  qs = '',
  title,
  intro,
  foot,
  children,
}: {
  lang: Lang;
  tab?: 'login' | 'signup';
  /** `?next=...` carried over when switching tabs. */
  qs?: string;
  title: string;
  intro?: string;
  foot?: ReactNode;
  children: ReactNode;
}) {
  const t = authText(lang);
  const d = dict(lang).account;
  return (
    <div className={`wrap ${s.page}`}>
      <div className={s.auth}>
        <aside className={s.brand}>
          <Logo lang={lang} deep />
          <div>
            <h2 className={s.headline}>{t.headline}</h2>
            <ul className={s.perks}>
              {t.perks.map((p, i) => (
                <li key={p} className={s.perk}>
                  <span className={s.perkIcon}>
                    <Icon name={PERK_ICONS[i] ?? 'check'} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <div className={s.formSide}>
          <div className={s.card}>
            {tab ? (
              <nav className={s.tabs} aria-label={t.tabsLabel}>
                <Link
                  className={cx(s.tab, tab === 'login' && s.tabOn)}
                  href={`${href(lang, '/login')}${qs}`}
                  aria-current={tab === 'login' ? 'page' : undefined}
                >
                  {d.loginLink}
                </Link>
                <Link
                  className={cx(s.tab, tab === 'signup' && s.tabOn)}
                  href={`${href(lang, '/signup')}${qs}`}
                  aria-current={tab === 'signup' ? 'page' : undefined}
                >
                  {d.signupLink}
                </Link>
              </nav>
            ) : null}
            <div>
              <h1 className={s.title}>{title}</h1>
              {intro ? <p className={s.intro}>{intro}</p> : null}
            </div>
            {children}
            {foot ? <p className={s.foot}>{foot}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
