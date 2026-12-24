import Link from 'next/link';
import { ProductGrid } from '~/components/ProductGrid';
import { EmptyState } from '~/components/States';
import { Button, Icon } from '~/components/ui';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { localizeDigits } from '~/lib/format';
import { FilterForm } from './FilterForm';
import { FilterSheet } from './FilterSheet';
import s from './Listing.module.css';
import { Pagination } from './Pagination';
import { type ListingQuery, toSearch } from './query';
import { SortSelect } from './SortSelect';
import { type Listing as ListingData, SORTS } from './types';

type Pill = { label: string; to: string };

function buildPills(lang: Lang, path: string, q: ListingQuery, data: ListingData): Pill[] {
  const d = dict(lang).browse;
  const at = (over: Partial<ListingQuery>) => `${href(lang, path)}${toSearch(q, over)}`;
  const pills: Pill[] = [];
  if (q.min !== null || q.max !== null) {
    const lo = q.min !== null ? `৳${localizeDigits(q.min, lang)}` : '';
    const hi = q.max ? `৳${localizeDigits(q.max, lang)}` : '';
    pills.push({
      label: `${d.price.replace(' (৳)', '')}: ${lo || '৳0'} - ${hi || '∞'}`,
      to: at({ min: null, max: null }),
    });
  }
  for (const b of q.brand) {
    const f = data.facets.brands.find((x) => x.slug === b);
    pills.push({
      label: `${d.brand}: ${f ? pick(lang, f.nameEn, f.nameBn) : b}`,
      to: at({ brand: q.brand.filter((x) => x !== b) }),
    });
  }
  if (q.rating) {
    pills.push({
      label: `★ ${fmt(d.ratingUp, { n: localizeDigits(q.rating, lang) })}`,
      to: at({ rating: null }),
    });
  }
  const avl: Record<string, string> = {
    in_stock: d.inStock,
    preorder: d.preorder,
    upcoming: d.upcoming,
  };
  for (const a of q.availability) {
    pills.push({
      label: `${d.availability}: ${avl[a]}`,
      to: at({ availability: q.availability.filter((x) => x !== a) }),
    });
  }
  for (const [key, ids] of Object.entries(q.attrs)) {
    const fac = data.facets.attributes.find((x) => x.key === key);
    for (const id of ids) {
      const o = fac?.options.find((x) => x.id === id);
      const rest = { ...q.attrs, [key]: ids.filter((x) => x !== id) };
      if (!rest[key]?.length) delete rest[key];
      pills.push({
        label: `${fac ? pick(lang, fac.nameEn, fac.nameBn) : key}: ${o ? pick(lang, o.valueEn, o.valueBn) : id}`,
        to: at({ attrs: rest }),
      });
    }
  }
  return pills;
}

/**
 * Shared body of the category and search pages: filters (URL-driven GET form), sort, active-filter
 * pills, product grid and crawlable pagination. `path` is the language-less page path.
 */
export function Listing({
  lang,
  path,
  q,
  data,
  hiddenQ = false,
}: {
  lang: Lang;
  path: string;
  q: ListingQuery;
  data: ListingData;
  /** Search page: keep `q` as a hidden field of the filter form. */
  hiddenQ?: boolean;
}) {
  const d = dict(lang).browse;
  const action = href(lang, path);
  const { facets } = data;
  const pills = buildPills(lang, path, q, data);
  const hiddenFields: [string, string][] = [];
  if (hiddenQ && q.q) hiddenFields.push(['q', q.q]);
  const sortHidden = [...new URLSearchParams(toSearch(q, { sort: null }))].filter(
    ([k]) => k !== 'page',
  );
  const sortValue = q.sort ?? (q.q ? 'relevance' : 'popular');
  const sortOptions = SORTS.filter((k) => (k === 'relevance' ? !!q.q : true)).map((k) => ({
    value: k,
    label: d.sorts[k],
  }));
  const countText =
    data.total === 1 ? d.result1 : fmt(d.results, { n: localizeDigits(data.total, lang) });
  const clearHref = `${action}${toSearch({
    ...q,
    brand: [],
    min: null,
    max: null,
    rating: null,
    availability: [],
    attrs: {},
  })}`;
  const pages = Math.max(1, Math.ceil(data.total / data.limit));
  const form = (variant: 'aside' | 'sheet') => (
    <FilterForm
      lang={lang}
      q={q}
      facets={facets}
      action={action}
      hidden={hiddenFields}
      variant={variant}
      clearHref={clearHref}
      hasActive={pills.length > 0}
    />
  );
  const empty = pills.length > 0 || !q.q;

  return (
    <FilterSheet
      aside={form('aside')}
      sheet={form('sheet')}
      lang={lang}
      activeCount={pills.length}
      clearHref={pills.length > 0 ? clearHref : null}
      labels={{
        filter: d.filter,
        filters: d.filters,
        clear: d.clearFilters,
        show: fmt(d.showResults, { n: localizeDigits(data.total, lang) }),
        view: d.viewMode,
        grid: d.gridView,
        list: d.listView,
      }}
      count={
        <p className={s.count} aria-live="polite">
          {countText}
        </p>
      }
      sort={
        <SortSelect
          className={s.sort}
          action={action}
          hidden={sortHidden}
          value={sortValue}
          options={sortOptions}
          label={d.sortBy}
          apply={d.apply}
        />
      }
    >
      {pills.length > 0 ? (
        <ul className={s.pills} aria-label={d.activeFilters}>
          {pills.map((p) => (
            <li key={p.to}>
              <Link className={s.pill} href={p.to} rel="nofollow">
                {p.label}
                <Icon name="close" size={14} strokeWidth={2.2} />
                <span className="sr-only">{d.removeFilter}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link className={s.clear} href={clearHref} rel="nofollow">
              {d.clearAll}
            </Link>
          </li>
        </ul>
      ) : null}
      {data.items.length > 0 ? (
        <>
          <ProductGrid
            products={data.items}
            lang={lang}
            compact
            priorityCount={4}
            renderHeart={(p) => <WishlistHeart productId={p.id} lang={lang} />}
          />
          {pages > 1 ? (
            <Pagination lang={lang} path={path} q={q} page={data.page} pages={pages} />
          ) : null}
        </>
      ) : (
        <EmptyState
          lang={lang}
          title={empty ? d.noMatch : d.noResults}
          body={empty ? d.noMatchBody : d.noResultsBody}
          action={
            pills.length > 0 ? (
              <Button href={clearHref} variant="primary" rel="nofollow">
                {d.clearAll}
              </Button>
            ) : undefined
          }
        />
      )}
    </FilterSheet>
  );
}
