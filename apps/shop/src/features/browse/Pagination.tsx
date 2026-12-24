import { Pagination as KitPagination } from '~/components/ui';
import type { Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { type ListingQuery, toSearch } from './query';

/** Numbered links (crawlable, no JS) on the kit pager. `path` is the language-less page path. */
export function Pagination({
  lang,
  path,
  q,
  page,
  pages,
}: {
  lang: Lang;
  path: string;
  q: ListingQuery;
  page: number;
  pages: number;
}) {
  return (
    <KitPagination
      lang={lang}
      page={page}
      pages={pages}
      hrefFor={(n) => `${href(lang, path)}${toSearch(q, { page: n })}`}
    />
  );
}
