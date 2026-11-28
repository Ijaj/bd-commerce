import { type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode, ImageSet } from '~/lib/types';

/** Category tree slimmed for the client-side drawer: names and links resolved on the server. */
export type DrawerNode = {
  id: string;
  href: string;
  name: string;
  icon: ImageSet | null;
  children: DrawerNode[];
};

export function toDrawerNodes(tree: CategoryNode[], lang: Lang): DrawerNode[] {
  return tree.map((c) => ({
    id: c.id,
    href: href(lang, `/c/${c.slug}`),
    name: pick(lang, c.nameEn, c.nameBn),
    icon: c.icon,
    children: toDrawerNodes(c.children, lang),
  }));
}
