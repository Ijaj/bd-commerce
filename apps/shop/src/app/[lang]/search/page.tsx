import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumb } from '~/components/Breadcrumb';
import { EmptyState } from '~/components/States';
import { fetchCategoryTree, fetchListing } from '~/features/browse/api';
import { Listing } from '~/features/browse/Listing';
import s from '~/features/browse/Page.module.css';
import { parseListingQuery, type RawSearchParams, withoutRating } from '~/features/browse/query';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';
import type { CategoryNode } from '~/lib/types';

type Props = LangProps & { searchParams: Promise<RawSearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang } = await routeParams(params);
  const q = withoutRating(parseListingQuery(await searchParams));
  const d = dict(lang);
  return {
    title: q.q ? fmt(d.browse.searchTitle, { q: q.q }) : d.pages.search,
    alternates: alternatesFor(lang, '/search'),
    robots: { index: false, follow: true },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { lang } = await routeParams(params);
  const q = withoutRating(parseListingQuery(await searchParams));
  const d = dict(lang);
  const crumbs = [{ label: d.common.home, href: href(lang, '/') }, { label: d.pages.search }];

  const head = (heading: string, sub?: string) => (
    <header className={s.pageTitle}>
      <h1 className={s.title}>{heading}</h1>
      {sub ? <p className={s.sub}>{sub}</p> : null}
    </header>
  );

  if (!q.q && q.brand.length === 0) {
    const tree = await fetchCategoryTree();
    return (
      <div className={`bdc-wrap ${s.page}`}>
        <Breadcrumb lang={lang} items={crumbs} />
        {head(d.pages.search)}
        <EmptyState
          lang={lang}
          icon="search"
          title={d.browse.searchPrompt}
          body={d.browse.searchPromptBody}
          action={<Suggest lang={lang} tree={tree} />}
        />
      </div>
    );
  }

  const [data, tree] = await Promise.all([fetchListing(q), fetchCategoryTree()]);
  const brandName = (() => {
    if (q.q || q.brand.length !== 1) return null;
    const b = data?.facets.brands.find((x) => x.slug === q.brand[0]);
    return b ? pick(lang, b.nameEn, b.nameBn) : q.brand[0];
  })();
  const heading = q.q
    ? fmt(d.browse.searchTitle, { q: q.q })
    : brandName
      ? fmt(d.browse.searchBrand, { brand: brandName })
      : d.pages.search;
  const suggestions = tree.slice(0, 8).map((c) => ({
    label: pick(lang, c.nameEn, c.nameBn),
    to: href(lang, `/c/${c.slug}`),
  }));

  return (
    <div className={`bdc-wrap ${s.page}`}>
      <Breadcrumb lang={lang} items={crumbs} />
      {head(heading)}
      {data ? (
        <Listing lang={lang} path="/search" q={q} data={data} hiddenQ suggestions={suggestions} />
      ) : (
        <EmptyState
          lang={lang}
          icon="search"
          title={d.browse.noResults}
          body={d.browse.noResultsBody}
        />
      )}
    </div>
  );
}

function Suggest({ lang, tree }: { lang: Lang; tree: CategoryNode[] }) {
  return (
    <div className="bdc-row bdc-row--wrap" style={{ justifyContent: 'center' }}>
      {tree.slice(0, 8).map((c) => (
        <Link key={c.id} className="bdc-chip" href={href(lang, `/c/${c.slug}`)}>
          {pick(lang, c.nameEn, c.nameBn)}
        </Link>
      ))}
    </div>
  );
}
