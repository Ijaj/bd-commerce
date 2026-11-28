import Link from 'next/link';
import { HeaderAccount, HeaderWishlist } from '~/features/account/HeaderLinks';
import { SearchBox } from '~/features/browse/SearchBox';
import { HeaderCart } from '~/features/cart/CartCount';
import { CategoryMenu } from '~/features/home/CategoryMenu';
import { getCategoryTree } from '~/features/home/data';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { Icon } from '../ui/Icon';
import { toDrawerNodes } from './drawer-nodes';
import s from './Header.module.css';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';

const NAV_ROOTS = 7;

/**
 * Sticky glass header. Phones/tablets: menu button (drawer), logo, wishlist + cart, search row.
 * Desktop (1100px+): logo, search with suggestions, wishlist/cart/account, and a nav row with the
 * "All categories" mega menu, the top categories, Offers and Flash sale. Condenses on scroll.
 */
export async function Header({ lang, hotline }: { lang: Lang; hotline?: string }) {
  const d = dict(lang).shell;
  const b = dict(lang).browse;
  const tree = await getCategoryTree();
  const searchLabels = {
    placeholder: d.searchPlaceholder,
    search: d.search,
    suggestions: b.suggestions,
    products: b.sugProducts,
    categories: b.sugCategories,
    brands: b.sugBrands,
    none: b.sugNone,
    all: b.searchAll,
  };
  return (
    <header className={s.hdr}>
      <div className={`wrap ${s.main}`}>
        <MobileMenu lang={lang} tree={toDrawerNodes(tree, lang)} hotline={hotline} />
        <Logo lang={lang} className={s.logo} />
        <div className={`desk ${s.searchWrap}`}>
          <SearchBox lang={lang} labels={searchLabels} button />
        </div>
        <div className={s.actions}>
          <HeaderWishlist lang={lang} />
          <HeaderCart lang={lang} />
          <HeaderAccount lang={lang} className="desk" />
        </div>
      </div>
      <div className={`wrap mob ${s.searchRow}`}>
        <SearchBox
          lang={lang}
          labels={{ ...searchLabels, placeholder: d.searchPlaceholderShort }}
        />
      </div>
      <nav className={`desk ${s.nav}`} aria-label={d.categoriesNav}>
        <div className={`wrap ${s.navIn}`}>
          {tree.length > 0 ? (
            <div className={s.cats}>
              <button type="button" className={s.catBtn} aria-haspopup="true">
                <Icon name="grid" size={16} />
                {d.allCategories}
                <Icon name="chevD" size={16} />
              </button>
              <div className={s.mega}>
                <CategoryMenu tree={tree} lang={lang} />
              </div>
            </div>
          ) : null}
          {tree.slice(0, NAV_ROOTS).map((c) => (
            <Link key={c.id} className={s.link} href={href(lang, `/c/${c.slug}`)}>
              {pick(lang, c.nameEn, c.nameBn)}
            </Link>
          ))}
          <span className={s.spacer} />
          <Link className={s.link} href={href(lang, '/offers')}>
            <Icon name="tag" size={16} />
            {d.offers}
          </Link>
          {/* TODO(later): show the LIVE dot only while a flash sale is live (needs the flash feed in the layout) */}
          <Link className={`${s.link} ${s.hot}`} href={`${href(lang, '/offers')}#flash`}>
            <Icon name="bolt" size={16} />
            {d.flashSale}
          </Link>
        </div>
      </nav>
    </header>
  );
}
