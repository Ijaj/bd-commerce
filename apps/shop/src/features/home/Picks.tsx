import { ProductGrid } from '~/components/ProductGrid';
import { Reveal } from '~/components/ui';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import type { Lang } from '~/i18n';
import { getSortedProducts } from './data';
import { PicksTabs } from './PicksTabs';
import { homeText } from './strings';

/** "Picked for you" tabs: New arrivals and Popular (GET /v1/public/products?sort=). Hidden when both are empty. */
export async function Picks({ lang }: { lang: Lang }) {
  const [fresh, popular] = await Promise.all([
    getSortedProducts('newest'),
    getSortedProducts('popular'),
  ]);
  const t = homeText(lang);
  const tabs = [
    { id: 'new', label: t.tabNew, items: fresh },
    { id: 'popular', label: t.tabPopular, items: popular },
  ]
    .filter((x) => x.items.length > 0)
    .map((x) => ({
      id: x.id,
      label: x.label,
      panel: (
        <ProductGrid
          products={x.items}
          lang={lang}
          renderHeart={(p) => <WishlistHeart productId={p.id} lang={lang} />}
        />
      ),
    }));
  if (tabs.length === 0) return null;
  return (
    <Reveal as="section" className="wrap">
      <PicksTabs title={t.picked} tabsLabel={t.tabsLabel} tabs={tabs} />
    </Reveal>
  );
}
