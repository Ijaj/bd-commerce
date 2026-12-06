import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Reveal } from '~/components/v2/Reveal';
import { SectionHead } from '~/components/v2/SectionHead';
import { TrustItems } from '~/components/v2/TrustItems';
import { Brands } from '~/features/home/Brands';
import { CategoryRail } from '~/features/home/CategoryRail';
import { CtaRow } from '~/features/home/CtaRow';
import { getCategoryTree, getHome, getPicked } from '~/features/home/data';
import { FeaturedBento } from '~/features/home/FeaturedBento';
import { Feed, FeedSkeleton } from '~/features/home/Feed';
import { Hero } from '~/features/home/Hero';
import { DEFAULT_ROW_EVERY, jsonLd } from '~/features/home/logic';
import p from '~/features/home/Page.module.css';
import { PickedTabs } from '~/features/home/PickedTabs';
import { RecentSection } from '~/features/home/RecentSection';
import { HomeFlashStrip } from '~/features/promotions/HomeFlashStrip';
import { dict } from '~/i18n';
import { absoluteUrl, alternatesFor, href } from '~/i18n/routing';
import { getSite } from '~/lib/api';
import { getBrands } from '~/lib/brands';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  const d = dict(lang).home;
  return {
    title: { absolute: d.metaTitle },
    description: d.metaDescription,
    alternates: alternatesFor(lang, '/'),
    openGraph: {
      title: d.metaTitle,
      description: d.metaDescription,
      url: absoluteUrl(href(lang, '/')),
      locale: lang === 'bn' ? 'bn_BD' : 'en_BD',
      alternateLocale: lang === 'bn' ? 'en_BD' : 'bn_BD',
    },
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang).home;
  const t = dict(lang).v2.home;
  const [home, tree, site, brands, picked] = await Promise.all([
    getHome(lang),
    getCategoryTree(),
    getSite(),
    getBrands(12),
    getPicked('new'),
  ]);
  const slides = home?.slides ?? [];
  const featured = home?.featuredCategories ?? [];
  const railItems = tree.length > 0 ? tree : featured;
  const railIds = new Set(railItems.slice(0, 10).map((c) => c.id));
  const bentoItems = featured.filter((c) => !railIds.has(c.id));
  const every = home?.feedRowEvery ?? DEFAULT_ROW_EVERY;

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'ShopName',
      url: absoluteUrl(href(lang, '/')),
      inLanguage: lang,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${absoluteUrl(href(lang, '/search'))}?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'ShopName',
      url: absoluteUrl('/'),
    },
  ];

  return (
    <div className={p.page}>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON.stringify output with "<" escaped */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <h1 className="sr-only">{d.h1}</h1>
      <Hero slides={slides} lang={lang} />
      <section className="bdc-wrap" aria-label={t.trustLabel}>
        <TrustItems lang={lang} site={site} layout="strip" />
      </section>
      <CategoryRail items={railItems} lang={lang} />
      <HomeFlashStrip lang={lang} />
      <PickedTabs lang={lang} initial={picked} />
      <Brands brands={brands} lang={lang} />
      <FeaturedBento items={bentoItems} lang={lang} />
      <RecentSection lang={lang} />
      <Reveal as="section" className="bdc-wrap" aria-labelledby="h-feed">
        <SectionHead id="h-feed" title={t.moreTitle} />
        <Suspense fallback={<FeedSkeleton lang={lang} />}>
          <Feed lang={lang} every={every} />
        </Suspense>
      </Reveal>
      <CtaRow lang={lang} contact={site?.contact} />
    </div>
  );
}
