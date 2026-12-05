import Link from 'next/link';
import { Icon } from '~/components/Icon';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode } from '~/lib/types';
import { MegaMenu } from './MegaMenu';
import s from './NavBar.module.css';

const MAX_LINKS = 7;

/** Desktop category row: "All categories" mega menu, the first top-level categories, then Offers + Flash sale. */
export function NavBar({ lang, tree }: { lang: Lang; tree: CategoryNode[] }) {
  const v = dict(lang).v2.shell;
  return (
    <nav className={`${s.nav} bdc-desk`} aria-label={v.categoriesNav}>
      <div className={`bdc-wrap ${s.in}`}>
        {tree.length > 0 ? <MegaMenu tree={tree} lang={lang} /> : null}
        <div className={s.links}>
          {tree.slice(0, MAX_LINKS).map((c) => (
            <Link key={c.id} className={s.link} href={href(lang, `/c/${c.slug}`)}>
              {pick(lang, c.nameEn, c.nameBn)}
            </Link>
          ))}
        </div>
        <span className={s.spacer} />
        <Link className={s.link} href={href(lang, '/offers')}>
          <Icon name="tag" size={16} />
          {v.offers}
        </Link>
        <Link className={`${s.link} ${s.hot}`} href={href(lang, '/offers')}>
          <span className="bdc-live__dot" style={{ color: 'var(--bdc-sale)' }} />
          {v.flashSale}
        </Link>
      </div>
    </nav>
  );
}
