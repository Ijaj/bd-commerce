import type { ReactNode } from 'react';
import { Button, Checkbox, Icon, Input, Radio } from '~/components/ui';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { formatNumber, localizeDigits } from '~/lib/format';
import s from './Filters.module.css';
import type { ListingQuery } from './query';
import { AVAILABILITY, type Listing as ListingData } from './types';

const RATINGS = [0, 4, 3];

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
      <summary>
        {title}
        <Icon name="chevD" size={18} />
      </summary>
      <div className={s.body}>{children}</div>
    </details>
  );
}

function Row({ label, count }: { label: string; count?: number }) {
  return (
    <span className={s.row}>
      <span>{label}</span>
      {count !== undefined ? <em>{formatNumber(count, 'en')}</em> : null}
    </span>
  );
}

/**
 * Filter controls as a plain GET form (works without JS). Rendered twice by Listing: in the desktop sidebar
 * (`variant="aside"`, submits on change, has its own Clear link) and in the phone bottom sheet (`"sheet"`,
 * submitted by the sheet's footer button through the `form` attribute).
 */
export function FilterForm({
  lang,
  q,
  facets,
  action,
  hidden,
  variant,
  clearHref,
  hasActive,
}: {
  lang: Lang;
  q: ListingQuery;
  facets: ListingData['facets'];
  action: string;
  hidden: [string, string][];
  variant: 'aside' | 'sheet';
  clearHref: string;
  hasActive: boolean;
}) {
  const d = dict(lang).browse;
  const showBrands = facets.brands.length > 1 || q.brand.length > 0;
  const availLabel = { in_stock: d.inStock, preorder: d.preorder, upcoming: d.upcoming };
  return (
    <form
      className={s.form}
      action={action}
      method="get"
      id={variant === 'sheet' ? 'filters-sheet' : undefined}
    >
      {hidden.map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {q.sort ? <input type="hidden" name="sort" value={q.sort} /> : null}
      <Group title={d.availability}>
        {AVAILABILITY.map((a) => (
          <Checkbox
            key={a}
            className={s.opt}
            name="availability"
            value={a}
            defaultChecked={q.availability.includes(a)}
            label={<Row label={availLabel[a]} count={facets.availability[a]} />}
          />
        ))}
      </Group>
      <Group title={d.price}>
        <div className={s.prow}>
          <Input
            aria-label={d.min}
            type="number"
            name="min"
            inputMode="numeric"
            min={0}
            placeholder={facets.price ? String(Math.floor(facets.price.min / 100)) : d.min}
            defaultValue={q.min ?? ''}
          />
          <span aria-hidden="true">-</span>
          <Input
            aria-label={d.max}
            type="number"
            name="max"
            inputMode="numeric"
            min={0}
            placeholder={facets.price ? String(Math.ceil(facets.price.max / 100)) : d.max}
            defaultValue={q.max ?? ''}
          />
          <Button type="submit" variant="soft" size="sm">
            {d.apply}
          </Button>
        </div>
      </Group>
      {showBrands ? (
        <Group title={d.brand}>
          {facets.brands.map((b) => (
            <Checkbox
              key={b.slug}
              className={s.opt}
              name="brand"
              value={b.slug}
              defaultChecked={q.brand.includes(b.slug)}
              label={<Row label={pick(lang, b.nameEn, b.nameBn)} count={b.count} />}
            />
          ))}
        </Group>
      ) : null}
      <Group title={d.rating}>
        {RATINGS.map((n) => (
          <Radio
            key={n}
            className={s.opt}
            name="rating"
            value={String(n)}
            defaultChecked={(q.rating ?? 0) === n}
            label={
              <Row
                label={
                  n === 0 ? d.anyRating : `★ ${fmt(d.ratingUp, { n: localizeDigits(n, lang) })}`
                }
              />
            }
          />
        ))}
      </Group>
      {facets.attributes.map((a) => (
        <Group
          key={a.key}
          title={pick(lang, a.nameEn, a.nameBn) + (a.unit ? ` (${a.unit})` : '')}
          open={!!q.attrs[a.key]?.length}
        >
          {a.options.map((o) => (
            <Checkbox
              key={o.id}
              className={s.opt}
              name={`attr.${a.key}`}
              value={o.id}
              defaultChecked={q.attrs[a.key]?.includes(o.id) ?? false}
              label={<Row label={pick(lang, o.valueEn, o.valueBn)} count={o.count} />}
            />
          ))}
        </Group>
      ))}
      {variant === 'aside' && hasActive ? (
        <Button href={clearHref} variant="ghost" size="sm" rel="nofollow">
          {d.clearAll}
        </Button>
      ) : null}
    </form>
  );
}
