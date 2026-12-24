import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Button, Icon } from '~/components/ui';
import { plainText } from '~/features/browse/seo';
import { fetchPage } from '~/features/pages/data';
import { pageBody, pageDate, pageTitle, withToc } from '~/features/pages/logic';
import s from '~/features/pages/pages.module.css';
import { pagesText } from '~/features/pages/strings';
import { Toc } from '~/features/pages/Toc';
import { dict, fmt } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { getSite } from '~/lib/api';
import { type LangProps, routeParams } from '~/lib/lang';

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
  const t = pagesText(lang);
  const title = pageTitle(lang, page);
  const { html, toc } = withToc(pageBody(lang, page));
  const contact = (await getSite())?.contact;
  const tel = contact?.hotline ? `tel:${contact.hotline.replace(/[^+\d]/g, '')}` : null;
  return (
    <div className={`wrap ${s.page}`}>
      <Breadcrumb
        lang={lang}
        items={[{ label: dict(lang).common.home, href: href(lang, '/') }, { label: title }]}
      />
      <header className={s.head}>
        <span className={s.updated}>
          {fmt(t.updated, { date: pageDate(page.updatedAt, lang) })}
        </span>
        <h1 className={s.title}>{title}</h1>
      </header>
      <div className={s.cms}>
        {toc.length > 1 ? <Toc items={toc} label={t.onThisPage} /> : null}
        <div className={s.body}>
          {/* HTML is sanitized by the API (allow-list) before it is stored/served */}
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized server-side */}
          <article className={s.prose} dangerouslySetInnerHTML={{ __html: html }} />
          {tel || contact?.email ? (
            <aside className={`${s.help}`}>
              <span className={s.helpText}>
                <b>{t.needHelp}</b>
                {t.needHelpBody}
              </span>
              <span className={s.helpBtns}>
                {tel ? (
                  <Button variant="accent" href={tel} iconLeft={<Icon name="phone" size={16} />}>
                    {t.call}
                  </Button>
                ) : null}
                {contact?.email ? (
                  <Button
                    variant="outline"
                    href={`mailto:${contact.email}`}
                    iconLeft={<Icon name="mail" size={16} />}
                  >
                    {t.writeUs}
                  </Button>
                ) : null}
              </span>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
