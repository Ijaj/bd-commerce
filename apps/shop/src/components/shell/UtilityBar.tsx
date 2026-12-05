import Link from 'next/link';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { telHref, whatsappHref } from '~/lib/site';
import type { SiteStatus } from '~/lib/types';
import { LangToggle } from './LangToggle';
import { ThemeToggle } from './ThemeToggle';
import s from './UtilityBar.module.css';

/** Desktop-only strip above the header: hotline + WhatsApp left; track order, help, language, theme right. */
export function UtilityBar({
  lang,
  site,
  hasFaq = false,
}: {
  lang: Lang;
  site: SiteStatus | null;
  /** Link Help only when the FAQ page is published (otherwise it would 404). */
  hasFaq?: boolean;
}) {
  const d = dict(lang);
  const contact = site?.contact;
  const hotline = contact?.hotline;
  const wa = whatsappHref(contact);
  return (
    <div className={`${s.util} bdc-desk`}>
      <div className={`bdc-wrap ${s.in}`}>
        {hotline ? (
          <a className={s.item} href={telHref(hotline)}>
            <Icon name="phone-call" size={16} />
            {d.shell.hotline} <b>{hotline}</b>
          </a>
        ) : null}
        {wa ? (
          <a className={s.item} href={wa} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" size={16} />
            {d.v2.shell.whatsapp}
          </a>
        ) : null}
        <span className={s.spacer} />
        <nav className={s.right} aria-label={d.shell.utility}>
          <Link className={s.item} href={href(lang, '/track')}>
            <Icon name="package" size={16} />
            {d.shell.trackOrder}
          </Link>
          {hasFaq ? (
            <Link className={s.item} href={href(lang, '/pages/faq')}>
              <Icon name="help" size={16} />
              {d.v2.shell.help}
            </Link>
          ) : null}
          <LangToggle lang={lang} />
          <ThemeToggle lang={lang} className={s.themeBtn} />
        </nav>
      </div>
    </div>
  );
}
