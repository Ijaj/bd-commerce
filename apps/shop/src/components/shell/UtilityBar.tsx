import Link from 'next/link';
import { Icon } from '~/components/ui/Icon';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { LangToggle } from './LangToggle';
import { ThemeToggle } from './ThemeToggle';
import s from './UtilityBar.module.css';

/** Desktop-only strip above the header: hotline left; track order, language and theme right. */
export function UtilityBar({ lang, hotline }: { lang: Lang; hotline?: string }) {
  const d = dict(lang).shell;
  return (
    <div className={`${s.bar} desk`}>
      <nav className={`wrap ${s.row}`} aria-label={d.utility}>
        {hotline ? (
          <a className={s.item} href={`tel:${hotline.replace(/[^+\d]/g, '')}`}>
            <Icon name="phone" size={16} />
            {d.hotline} <b>{hotline}</b>
          </a>
        ) : null}
        <span className={s.spacer} />
        <Link className={s.item} href={href(lang, '/track')}>
          <Icon name="pkg" size={16} />
          {d.trackOrder}
        </Link>
        <LangToggle lang={lang} />
        <ThemeToggle lang={lang} />
      </nav>
    </div>
  );
}
