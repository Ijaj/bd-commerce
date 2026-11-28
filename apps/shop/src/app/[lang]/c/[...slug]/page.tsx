import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Img } from '~/components/Img';
import { Chip, cx, Icon } from '~/components/ui';
import { fetchListing } from '~/features/browse/api';
import { JsonLd } from '~/features/browse/JsonLd';
import { Listing } from '~/features/browse/Listing';
import s from '~/features/browse/Page.module.css';
import { isFiltered, parseListingQuery, type RawSearchParams } from '~/features/browse/query';
import { breadcrumbLd, plainText } from '~/features/browse/seo';
import { dict, pick } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export const revalidate = 60;

type Props = LangProps<{ slug: string[] }> & { searchParams: Promise<RawSearchParams> };

const lastSlug = (slug: string[]) => decodeURIComponent(slug[slug.length - 1] ?? '');

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang, slug } = await routeParams(params);
  const q = parseListingQuery(await searchParams);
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
  const q = parseListingQuery(await searchParams);
  const data = await fetchListing(q, lastSlug(slug));
  const cat = data?.category;
  if (!data || !cat) notFound();
  const d = dict(lang);
  const name = pick(lang, cat.nameEn, cat.nameBn);
  const desc = pick(lang, cat.descriptionEn ?? '', cat.descriptionBn);
  const path = `/c/${cat.slug}`;
  const root = cat.breadcrumb[0]?.slug ?? cat.slug;
  const hue = (([...root].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 4) + 1) as 1 | 2 | 3 | 4;

  return (
    <div className="wrap page">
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
      <header className={cx(s.lhead, s[`tint${hue}`])}>
        <div className={s.lheadText}>
          <h1 className={s.lTitle}>{name}</h1>
          {desc ? <p className={s.lSub}>{desc}</p> : null}
        </div>
        {cat.children.length > 0 ? (
          <nav className={s.subcats} aria-label={d.browse.subCategories}>
            <Chip href={href(lang, path)} active>
              {d.browse.allSub}
            </Chip>
            {cat.children.map((c) => (
              <Chip key={c.id} href={href(lang, `/c/${c.slug}`)}>
                {pick(lang, c.nameEn, c.nameBn)}
              </Chip>
            ))}
          </nav>
        ) : null}
        <span className={s.art} aria-hidden="true">
          {cat.banner ? (
            <Img image={cat.banner} alt="" sizes="320px" className={s.artImg} />
          ) : (
            <Icon name="grid" size={160} strokeWidth={0.8} />
          )}
        </span>
      </header>
      <Listing lang={lang} path={path} q={q} data={data} />
    </div>
  );
}
