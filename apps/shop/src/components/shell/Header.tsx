import { Icon } from '~/components/Icon';
import { HeaderAccount, HeaderWishlist } from '~/features/account/HeaderLinks';
import { SearchBox } from '~/features/browse/SearchBox';
import { CartCount } from '~/features/cart/CartCount';
import { getCategoryTree } from '~/features/home/data';
import { CartLink } from '~/features/shell/CartLink';
import { MenuButton } from '~/features/shell/MenuButton';
import { MobileLangLink } from '~/features/shell/MobileLangLink';
import { NavBar } from '~/features/shell/NavBar';
import { StickyHeader } from '~/features/shell/StickyHeader';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import type { SiteStatus } from '~/lib/types';
import s from './Header.module.css';
import { Logo } from './Logo';

/**
 * v2 header: mobile = menu button, logo, language, wishlist, cart, then a search row; desktop = logo, big search,
 * icon buttons with labels, then the category row with the mega menu.
 */
export async function Header({ lang }: { lang: Lang; site?: SiteStatus | null }) {
  const d = dict(lang);
  const b = d.browse;
  const tree = await getCategoryTree();
  const labels = {
    placeholder: d.shell.searchPlaceholder,
    search: d.shell.search,
    suggestions: b.suggestions,
    products: b.sugProducts,
    categories: b.sugCategories,
    brands: b.sugBrands,
    none: b.sugNone,
    all: b.searchAll,
    popular: d.v2.shell.popular,
    chips: d.v2.shell.popularChips,
  };
  return (
    <StickyHeader>
      <div className={`bdc-wrap ${s.main}`}>
        <MenuButton lang={lang} />
        <Logo lang={lang} className={s.logo} />
        <div className={`${s.searchWrap} bdc-desk`}>
          <SearchBox lang={lang} labels={labels} submitLabel={d.shell.search} />
        </div>
        <div className={s.actions}>
          <MobileLangLink lang={lang} />
          <HeaderWishlist lang={lang} />
          <CartLink href={href(lang, '/cart')} label={d.shell.cart}>
            <Icon name="cart" size={22} />
            <CartCount lang={lang} />
            <span className="bdc-ibtn__label">{d.shell.cart}</span>
          </CartLink>
          <HeaderAccount lang={lang} className="bdc-desk" />
        </div>
      </div>
      <div className={`bdc-wrap ${s.searchRow} bdc-mob`}>
        <SearchBox
          lang={lang}
          labels={{ ...labels, placeholder: d.shell.searchPlaceholderShort }}
        />
      </div>
      <NavBar lang={lang} tree={tree} />
    </StickyHeader>
  );
}
