import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon } from '~/components/Icon';
import { Img, tintFor } from '~/components/Img';
import { HScroll } from '~/components/v2/HScroll';
import { fetchListing } from '~/features/browse/api';
import { JsonLd } from '~/features/browse/JsonLd';
import { Listing } from '~/features/browse/Listing';
import s from '~/features/browse/Page.module.css';
import {
  isFiltered,
  parseListingQuery,
  type RawSearchParams,
  withoutRating,
} from '~/features/browse/query';
import { breadcrumbLd, plainText } from '~/features/browse/seo';
import { categoryGlyph } from '~/features/shell/glyphs';
import { dict, pick } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export const revalidate = 60;

type Props = LangProps<{ slug: string[] }> & { searchParams: Promise<RawSearchParams> };

const lastSlug = (slug: string[]) => decodeURIComponent(slug[slug.length - 1] ?? '');

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang, slug } = await routeParams(params);
  const q = withoutRating(parseListingQuery(await searchParams));
  const data = await fetchListing(q, lastSlug(slug));
  const cat = data?.category;
  if (!cat) return { title: dict(lang).states.notFoundTitle, robots: { index: false } };
  const name = pick(lang, cat.nameEn, cat.nameBn);
  const path = `/c/${cat.slug}`;
  const pageSuffix = q.page > 1 && !isFiltered(q) ? `?page=${q.page}` : '';
  const image = cat.banner?.url1200;
  const description =
    cat.seoDescription ??
    plainText(pick(lang, cat.descriptionEn ?? '', cat.descriptionBn)) ??
    undefined;
  return {
    title: cat.seoTitle ?? name,
    description,
    alternates: alternatesFor(lang, `${path}${pageSuffix}`),
    robots: isFiltered(q) ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      title: cat.seoTitle ?? name,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { lang, slug } = await routeParams(params);
  const q = withoutRating(parseListingQuery(await searchParams));
  const data = await fetchListing(q, lastSlug(slug));
  const cat = data?.category;
  if (!data || !cat) notFound();
  const d = dict(lang);
  const name = pick(lang, cat.nameEn, cat.nameBn);
  const desc = pick(lang, cat.descriptionEn ?? '', cat.descriptionBn);
  const path = `/c/${cat.slug}`;
  const root = cat.breadcrumb[0]?.slug ?? cat.slug;
  const tint = tintFor(root);
  const bannerImg = cat.banner;
  const v = d.v2.listing;

  return (
    <div className={`bdc-wrap ${s.page}`}>
      <JsonLd data={breadcrumbLd(lang, d.common.home, cat.breadcrumb)} />
      <Breadcrumb
        lang={lang}
        items={[
          { label: d.common.home, href: href(lang, '/') },
          ...cat.breadcrumb.map((c, i) => ({
            label: pick(lang, c.nameEn, c.nameBn),
            href: i === cat.breadcrumb.length - 1 ? undefined : href(lang, `/c/${c.slug}`),
          })),
        ]}
      />
      <header className={`${s.head} bdc-tint-${tint} ${bannerImg ? s.onImg : ''}`}>
        {bannerImg ? (
          <>
            <Img className={s.headImg} image={bannerImg} alt="" sizes="100vw" priority />
            <span className={s.headShade} aria-hidden="true" />
          </>
        ) : (
          <span className={s.art} aria-hidden="true">
            <Icon name={categoryGlyph(cat)} size={200} />
          </span>
        )}
        <div className={s.pageTitle}>
          <h1 className={s.title}>{name}</h1>
          <p className={s.sub}>{desc || v.categorySub}</p>
        </div>
        {cat.children.length > 0 ? (
          <nav className={s.subcats} aria-label={d.browse.subCategories}>
            <HScroll ariaLabel={d.browse.subCategories} lang={lang} itemWidth="chip">
              <Link className="bdc-chip is-active" href={href(lang, path)} aria-current="page">
                {v.all}
              </Link>
              {cat.children.map((c) => (
                <Link key={c.id} className="bdc-chip" href={href(lang, `/c/${c.slug}`)}>
                  <Img
                    className={s.chipImg}
                    image={c.image}
                    alt=""
                    sizes="24px"
                    placeholderRatio={1}
                    tint={tintFor(c.slug)}
                    glyph={categoryGlyph(c)}
                  />
                  {pick(lang, c.nameEn, c.nameBn)}
                </Link>
              ))}
            </HScroll>
          </nav>
        ) : null}
      </header>
      <Listing lang={lang} path={path} q={q} data={data} scopeName={name} />
    </div>
  );
}
