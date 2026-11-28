import { dict, type Lang } from '~/i18n';
import { type Crumb, Crumbs } from './ui/Nav';

export type { Crumb };

/** Breadcrumb trail. The last item is the current page (bold) and is not a link. Pass full hrefs (use `href(lang, ...)`). */
export function Breadcrumb({ items, lang }: { items: Crumb[]; lang: Lang }) {
  return <Crumbs items={items} label={dict(lang).shell.breadcrumb} />;
}
