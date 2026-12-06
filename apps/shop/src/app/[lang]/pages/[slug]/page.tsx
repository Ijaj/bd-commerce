import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon } from '~/components/Icon';
import { plainText } from '~/features/browse/seo';
import { fetchPage } from '~/features/pages/data';
import { pageBody, pageTitle } from '~/features/pages/logic';
import s from '~/features/pages/pages.module.css';
import { withToc } from '~/features/pages/toc';
import { dict, fmt } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { getSite } from '~/lib/api';
import { type LangProps, routeParams } from '~/lib/lang';
import { whatsappHref } from '~/lib/site';

export const revalidate = 60;

// No paths at build time: rendered on first request, then cached and revalidated (ISR).
export function generateStaticParams() {
  return [];
}

type Props = LangProps<{ slug: string }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await routeParams(params);
  const page = await fetchPage(decodeURIComponent(slug));
  if (!page) return { title: dict(lang).states.notFoundTitle, robots: { index: false } };
  const title = page.seoTitle ?? pageTitle(lang, page);
  const description = page.seoDescription ?? plainText(pageBody(lang, page));
  return {
    title,
    description,
    alternates: alternatesFor(lang, `/pages/${page.slug}`),
    openGraph: { type: 'website', title, description },
  };
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await routeParams(params);
  const page = await fetchPage(decodeURIComponent(slug));
  if (!page) notFound();
  const d = dict(lang);
  const v = d.v2.listing;
  const title = pageTitle(lang, page);
  const { html, toc } = withToc(pageBody(lang, page));
  const site = await getSite();
  const wa = whatsappHref(site?.contact);
  const updated = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(page.updatedAt));
  return (
    <div className={`bdc-wrap ${s.page}`}>
      <Breadcrumb
        lang={lang}
        items={[{ label: d.common.home, href: href(lang, '/') }, { label: title }]}
      />
      <header className={s.head}>
        <span className="bdc-badge bdc-badge--outline">
          {fmt(v.lastUpdated, { date: updated })}
        </span>
        <h1 className={s.title}>{title}</h1>
      </header>
      <div className={toc.length > 1 ? s.cms : s.cmsOne}>
        {toc.length > 1 ? (
          <nav className={s.toc} aria-label={v.onThisPage}>
            <p>{v.onThisPage}</p>
            {toc.map((x) => (
              <a key={x.id} href={`#${x.id}`}>
                {x.text}
              </a>
            ))}
          </nav>
        ) : null}
        <article className={s.article}>
          {/* HTML is sanitized by the API (allow-list) before it is stored/served */}
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized server-side */}
          <div className={s.prose} dangerouslySetInnerHTML={{ __html: html }} />
          <div className={s.help}>
            <span>
              <b>{v.needHelp}</b>
              <span className="bdc-muted">{v.needHelpBody}</span>
            </span>
            {wa ? (
              <a className="bdc-btn bdc-btn--accent" href={wa} rel="noopener" target="_blank">
                <Icon name="whatsapp" size={18} />
                {v.chat}
              </a>
            ) : null}
          </div>
        </article>
      </div>
    </div>
  );
}
