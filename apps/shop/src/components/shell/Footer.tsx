import Link from 'next/link';
import { Icon, type IconName } from '~/components/Icon';
import { TrustItems } from '~/components/v2/TrustItems';
import { fetchFooterPages } from '~/features/pages/data';
import { pageTitle } from '~/features/pages/logic';
import { dict, type Lang, t } from '~/i18n';
import { href } from '~/i18n/routing';
import { socialLinks, telHref, whatsappHref } from '~/lib/site';
import type { SiteStatus } from '~/lib/types';
import s from './Footer.module.css';
import { LangToggle } from './LangToggle';
import { Logo } from './Logo';

/** Pages that live in "Customer care" instead of "Company". */
const CARE_SLUGS = ['returns', 'faq', 'contact', 'delivery'];

/** v2 footer: brand + contact, Company (CMS pages), Customer care, social, payment/courier marks, promises, language. */
export async function Footer({ lang, site }: { lang: Lang; site?: SiteStatus | null }) {
  const d = dict(lang);
  const v = d.v2.shell;
  const contact = site?.contact;
  const pages = await fetchFooterPages();
  const company = pages.filter((p) => !CARE_SLUGS.includes(p.slug));
  const care = CARE_SLUGS.map((slug) => pages.find((p) => p.slug === slug)).filter(
    (p): p is NonNullable<typeof p> => !!p,
  );
  const wa = whatsappHref(contact);
  const address = contact?.address ? t(lang, contact.address).trim() : '';
  const social = socialLinks(contact);
  return (
    <footer className={s.footer}>
      <div className={`bdc-wrap ${s.promises}`}>
        <TrustItems lang={lang} site={site ?? null} layout="list" />
      </div>
      <div className={`bdc-wrap ${s.top}`}>
        <div className={s.brand}>
          <Logo lang={lang} deep />
          <p className={s.blurb}>{d.footer.about}</p>
          <div className={s.contact}>
            {contact?.hotline ? (
              <a className={s.line} href={telHref(contact.hotline)}>
                <Icon name="phone-call" size={20} />
                {v.hotlineLine} · {contact.hotline}
              </a>
            ) : null}
            {wa ? (
              <a className={s.line} href={wa} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={20} />
                {v.whatsapp}
              </a>
            ) : null}
            {contact?.email ? (
              <a className={s.line} href={`mailto:${contact.email}`}>
                <Icon name="mail" size={20} />
                {contact.email}
              </a>
            ) : null}
            {address ? (
              <p className={s.address}>
                <Icon name="location" size={18} />
                <span>{address}</span>
              </p>
            ) : null}
          </div>
        </div>
        {company.length > 0 ? (
          <div>
            <h4>{d.footer.company}</h4>
            <ul>
              {company.map((p) => (
                <li key={p.slug}>
                  <Link href={href(lang, `/pages/${p.slug}`)}>{pageTitle(lang, p)}</Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div>
          <h4>{d.footer.care}</h4>
          <ul>
            <li>
              <Link href={href(lang, '/track')}>{d.footer.track}</Link>
            </li>
            {care.map((p) => (
              <li key={p.slug}>
                <Link href={href(lang, `/pages/${p.slug}`)}>{pageTitle(lang, p)}</Link>
              </li>
            ))}
          </ul>
        </div>
        {social.length > 0 ? (
          <div>
            <h4>{v.footFollow}</h4>
            <div className={s.social}>
              {social.map((x) => (
                <a
                  key={x.key}
                  href={x.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={v.social[x.key]}
                >
                  <Icon name={x.key as IconName} size={20} />
                </a>
              ))}
            </div>
          </div>
        ) : null}
        <div className={s.pay}>
          <h4 style={{ margin: 0 }}>{d.footer.weAccept}</h4>
          <div className={s.logos}>
            <span className={`${s.logo} ${s.cod}`}>
              <Icon name="cod" size={16} />
              {v.footCod}
            </span>
          </div>
          <h4 style={{ margin: '8px 0 0' }}>{v.footDelivered}</h4>
          <div className={s.logos}>
            <span className={s.logo}>Steadfast</span>
            <span className={s.logo}>Pathao</span>
          </div>
        </div>
      </div>
      <div className={`bdc-wrap ${s.bottom}`}>
        <span>{d.footer.copyright}</span>
        <span className={s.made}>
          {v.madeFor}
          <LangToggle lang={lang} deep />
        </span>
      </div>
    </footer>
  );
}
