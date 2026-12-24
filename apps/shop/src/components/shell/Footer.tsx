import Link from 'next/link';
import { fetchFooterPages } from '~/features/pages/data';
import { pageTitle } from '~/features/pages/logic';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import type { SiteStatus } from '~/lib/types';
import { Icon } from '../ui/Icon';
import s from './Footer.module.css';
import { LangToggle } from './LangToggle';
import { Logo } from './Logo';

const tel = (n: string) => `tel:${n.replace(/[^+\d]/g, '')}`;

export async function Footer({ lang, contact }: { lang: Lang; contact?: SiteStatus['contact'] }) {
  const d = dict(lang).footer;
  const pages = await fetchFooterPages();
  return (
    <footer className={s.foot}>
      <div className={`wrap ${s.top}`}>
        <div className={s.brand}>
          <Logo lang={lang} deep />
          <p className={s.blurb}>{d.about}</p>
          {contact?.hotline || contact?.email ? (
            <div className={s.contact}>
              {contact.hotline ? (
                <a className={s.line} href={tel(contact.hotline)}>
                  <Icon name="phone" size={20} />
                  {dict(lang).shell.hotline} · {contact.hotline}
                </a>
              ) : null}
              {contact.email ? (
                <a className={s.line} href={`mailto:${contact.email}`}>
                  <Icon name="mail" size={20} />
                  {contact.email}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
        {pages.length > 0 ? (
          <div>
            <h4>{d.company}</h4>
            <ul>
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link href={href(lang, `/pages/${p.slug}`)}>{pageTitle(lang, p)}</Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div>
          <h4>{d.care}</h4>
          <ul>
            <li>
              <Link href={href(lang, '/track')}>{d.track}</Link>
            </li>
          </ul>
        </div>
        <div className={s.pay}>
          <h4>{d.weAccept}</h4>
          <div className={s.logos}>
            <span className={s.cod}>
              <Icon name="cash" size={16} />
              {d.cod}
            </span>
          </div>
        </div>
      </div>
      <div className={`wrap ${s.bottom}`}>
        <span>{d.copyright}</span>
        <span className={s.made}>
          {d.madeFor}
          <LangToggle lang={lang} deep />
        </span>
      </div>
    </footer>
  );
}
