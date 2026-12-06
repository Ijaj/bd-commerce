import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '~/components/Icon';
import { EmptyState } from '~/components/States';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatNumber, localizeDigits } from '~/lib/format';
import { FilterSheet } from './FilterSheet';
import s from './Listing.module.css';
import { Pagination } from './Pagination';
import { type ListingQuery, toSearch } from './query';
import { ResultsView } from './ResultsView';
import { SortSelect } from './SortSelect';
import { AVAILABILITY, type Listing as ListingData, SORTS } from './types';

function Group({
  title,
  open = true,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className={s.group} open={open}>
      <summary>{title}</summary>
      <div className={s.groupBody}>{children}</div>
    </details>
  );
}

function Check({
  name,
  value,
  checked,
  label,
  count,
  type = 'checkbox',
}: {
  name: string;
  value: string;
  checked: boolean;
  label: string;
  count?: number;
  type?: 'checkbox' | 'radio';
}) {
  return (
    <label className={s.opt}>
      <input type={type} name={name} value={value} defaultChecked={checked} />
      <span className={s.optLabel}>{label}</span>
      {count !== undefined ? <em className={s.optCount}>{formatNumber(count, 'en')}</em> : null}
    </label>
  );
}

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
 * chips, product grid/list and crawlable pagination. `path` is the language-less page path.
 */
export function Listing({
  lang,
  path,
  q,
  data,
  hiddenQ = false,
  scopeName,
  suggestions = [],
}: {
  lang: Lang;
  path: string;
  q: ListingQuery;
  data: ListingData;
  /** Search page: keep `q` as a hidden field of the filter form. */
  hiddenQ?: boolean;
  /** Category name for "N results in X". */
  scopeName?: string;
  /** Empty-state category links. */
  suggestions?: { label: string; to: string }[];
}) {
  const d = dict(lang).browse;
  const v = dict(lang).v2.listing;
  const action = href(lang, path);
  const { facets } = data;
  const pills = buildPills(lang, path, q, data);
  const showBrands = facets.brands.length > 1 || q.brand.length > 0;
  const availLabel = { in_stock: d.inStock, preorder: d.preorder, upcoming: d.upcoming };
  const hiddenFields: [string, string][] = [];
  if (hiddenQ && q.q) hiddenFields.push(['q', q.q]);
  const sortHidden = [...new URLSearchParams(toSearch(q, { sort: null }))].filter(
    ([k]) => k !== 'page',
  );
  const sortValue = q.sort && q.sort !== 'rating' ? q.sort : q.q ? 'relevance' : 'popular';
  const sortOptions = SORTS.filter((k) => k !== 'rating' && (k === 'relevance' ? !!q.q : true)).map(
    (k) => ({ value: k, label: d.sorts[k] }),
  );
  const n = localizeDigits(data.total, lang);
  const countText = scopeName
    ? data.total === 1
      ? fmt(v.resultIn, { name: scopeName })
      : fmt(v.resultsIn, { n, name: scopeName })
    : data.total === 1
      ? d.result1
      : fmt(d.results, { n });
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
  const BRAND_VISIBLE = 6;
  const brandsHead = facets.brands.slice(0, BRAND_VISIBLE);
  const brandsRest = facets.brands.slice(BRAND_VISIBLE);
  const brandRow = (b: (typeof facets.brands)[number]) => (
    <Check
      key={b.slug}
      name="brand"
      value={b.slug}
      checked={q.brand.includes(b.slug)}
      label={pick(lang, b.nameEn, b.nameBn)}
      count={b.count}
    />
  );

  const filters = (
    <form className={s.fform} action={action} method="get">
      {hiddenFields.map(([k, val]) => (
        <input key={k} type="hidden" name={k} value={val} />
      ))}
      {q.sort ? <input type="hidden" name="sort" value={q.sort} /> : null}
      <div className={s.fbody}>
        <Group title={d.availability}>
          {AVAILABILITY.map((a) => (
            <Check
              key={a}
              name="availability"
              value={a}
              checked={q.availability.includes(a)}
              label={availLabel[a]}
              count={facets.availability[a]}
            />
          ))}
        </Group>
        <Group title={d.price}>
          <div className={s.prow}>
            <label>
              <span className="bdc-sr">{d.min}</span>
              <input
                className="bdc-input"
                type="number"
                name="min"
                inputMode="numeric"
                min={0}
                placeholder={facets.price ? String(Math.floor(facets.price.min / 100)) : d.min}
                defaultValue={q.min ?? ''}
              />
            </label>
            <span className="bdc-muted" aria-hidden="true">
              {v.priceTo}
            </span>
            <label>
              <span className="bdc-sr">{d.max}</span>
              <input
                className="bdc-input"
                type="number"
                name="max"
                inputMode="numeric"
                min={0}
                placeholder={facets.price ? String(Math.ceil(facets.price.max / 100)) : d.max}
                defaultValue={q.max ?? ''}
              />
            </label>
            <button className={`bdc-btn bdc-btn--sm ${s.apply}`} type="submit">
              {d.apply}
            </button>
          </div>
        </Group>
        {showBrands ? (
          <Group title={d.brand}>
            {brandsHead.map(brandRow)}
            {brandsRest.length > 0 ? (
              <details
                className={s.moreBrands}
                open={brandsRest.some((b) => q.brand.includes(b.slug))}
              >
                <summary>
                  {fmt(v.moreBrands, { n: localizeDigits(brandsRest.length, lang) })}
                </summary>
                {brandsRest.map(brandRow)}
              </details>
            ) : null}
          </Group>
        ) : null}
        {facets.attributes.map((a) => (
          <Group
            key={a.key}
            title={pick(lang, a.nameEn, a.nameBn) + (a.unit ? ` (${a.unit})` : '')}
            open={!!q.attrs[a.key]?.length}
          >
            {a.options.map((o) => (
              <Check
                key={o.id}
                name={`attr.${a.key}`}
                value={o.id}
                checked={q.attrs[a.key]?.includes(o.id) ?? false}
                label={pick(lang, o.valueEn, o.valueBn)}
                count={o.count}
              />
            ))}
          </Group>
        ))}
      </div>
      <div className={s.ffoot}>
        {pills.length > 0 ? (
          <Link className="bdc-btn" href={clearHref}>
            {v.clear}
          </Link>
        ) : null}
        <button className={`bdc-btn bdc-btn--primary ${s.showBtn}`} type="submit">
          {fmt(d.showResults, { n })}
        </button>
      </div>
    </form>
  );

  const chips =
    pills.length > 0 ? (
      <ul className={s.chips} aria-label={d.activeFilters}>
        {pills.map((p) => (
          <li key={p.to}>
            <Link className={`bdc-chip bdc-chip--remove`} href={p.to} rel="nofollow">
              {p.label}
              <Icon name="close" size={13} />
              <span className="bdc-sr">{d.removeFilter}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link className={s.clear} href={clearHref} rel="nofollow">
            {d.clearAll}
          </Link>
        </li>
      </ul>
    ) : (
      <span />
    );

  const filtered = pills.length > 0 || !q.q;

  return (
    <FilterSheet
      filters={filters}
      activeCount={pills.length}
      labels={{ filter: d.filter, filters: d.filters, close: d.close }}
      bar={
        <>
          <p className={s.count} aria-live="polite">
            {countText}
          </p>
          <SortSelect
            className={s.sort}
            action={action}
            hidden={sortHidden}
            value={sortValue}
            options={sortOptions}
            label={d.sortBy}
            apply={d.apply}
          />
        </>
      }
    >
      {data.items.length > 0 ? (
        <>
          <ResultsView
            products={data.items}
            lang={lang}
            chips={chips}
            labels={{ view: v.viewLabel, grid: v.gridView, list: v.listView }}
          />
          {pages > 1 ? (
            <Pagination
              lang={lang}
              path={path}
              q={q}
              page={data.page}
              pages={pages}
              label={d.pagination}
            />
          ) : null}
        </>
      ) : (
        <div className={s.empty}>
          {pills.length > 0 ? chips : null}
          <EmptyState
            lang={lang}
            icon="search"
            title={filtered ? d.noMatch : d.noResults}
            body={filtered ? d.noMatchBody : d.noResultsBody}
            action={
              suggestions.length > 0 ? (
                <div className={s.sugg}>
                  {suggestions.map((c) => (
                    <Link key={c.to} className="bdc-chip" href={c.to}>
                      {c.label}
                    </Link>
                  ))}
                </div>
              ) : pills.length > 0 ? (
                <Link className="bdc-btn bdc-btn--primary" href={clearHref}>
                  {d.clearAll}
                </Link>
              ) : undefined
            }
          />
        </div>
      )}
    </FilterSheet>
  );
}
