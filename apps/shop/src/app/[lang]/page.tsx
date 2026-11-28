import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Reveal, SectionHead } from '~/components/ui';
import { Carousel } from '~/features/home/Carousel';
import { getHome } from '~/features/home/data';
import { FeaturedCategories } from '~/features/home/FeaturedCategories';
import { Feed, FeedSkeleton } from '~/features/home/Feed';
import s from '~/features/home/Home.module.css';
import { DEFAULT_ROW_EVERY, jsonLd } from '~/features/home/logic';
import { Picks } from '~/features/home/Picks';
import { HomeFlashStrip } from '~/features/promotions/HomeFlashStrip';
import { dict } from '~/i18n';
import { absoluteUrl, alternatesFor, href } from '~/i18n/routing';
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
  const home = await getHome(lang);
  const slides = home?.slides ?? [];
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
    <>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON.stringify output with "<" escaped */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <h1 className="sr-only">{d.h1}</h1>
      <div className={s.page}>
        {slides.length > 0 ? (
          <section className={`wrap ${s.hero}`} aria-label={d.featured}>
            <Carousel
              slides={slides}
              lang={lang}
              labels={{
                region: d.promo,
                prev: d.prev,
                next: d.next,
                pause: d.pause,
                play: d.play,
                goTo: d.goTo,
                slideOf: d.slideOf,
              }}
            />
          </section>
        ) : null}
        <FeaturedCategories items={home?.featuredCategories ?? []} lang={lang} />
        <HomeFlashStrip lang={lang} />
        <Picks lang={lang} />
        <Reveal as="section" className={`wrap ${s.feed}`} aria-labelledby="h-feed">
          <SectionHead title={d.justForYou} />
          <Suspense fallback={<FeedSkeleton lang={lang} />}>
            <Feed lang={lang} every={every} />
          </Suspense>
        </Reveal>
      </div>
    </>
  );
}
