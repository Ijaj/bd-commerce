import { ProductCard } from '~/components/ProductCard';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import type { Lang } from '~/i18n';
import type { ProductCard as ProductCardData } from '~/lib/types';
import s from './HomeGrid.module.css';

/**
 * Home product grid: 2 columns on phones, 3 on tablets, 6 on desktop (board `.bdc-grid`).
 * `capped` shows 8 cards on phones and 9 on tablets so rows stay full; desktop shows all 12.
 */
export function HomeGrid({
  products,
  lang,
  priorityCount = 0,
  capped = false,
}: {
  products: ProductCardData[];
  lang: Lang;
  priorityCount?: number;
  capped?: boolean;
}) {
  return (
    <ul className={`${s.grid} ${capped ? s.capped : ''}`}>
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard
            product={p}
            lang={lang}
            priority={i < priorityCount}
            heart={<WishlistHeart productId={p.id} lang={lang} />}
          />
        </li>
      ))}
    </ul>
  );
}
