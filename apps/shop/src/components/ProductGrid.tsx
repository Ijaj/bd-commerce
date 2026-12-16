import type { ReactNode } from 'react';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import type { Lang } from '~/i18n';
import type { ProductCard as ProductCardData } from '~/lib/types';
import { ProductCard } from './ProductCard';
import s from './ProductGrid.module.css';

/**
 * Responsive grid of ProductCard: 2 cols on phones, 3 on tablets, 6 on desktop
 * (`compact`: max 4, for pages with a filter sidebar). `variant="list"` = one row per product.
 * The first `priorityCount` images load eagerly. Hearts: `withHearts` adds the standard wishlist
 * heart to every card; `renderHeart` overrides it per card.
 */
export function ProductGrid({
  products,
  lang,
  compact = false,
  priorityCount = 0,
  renderHeart,
  variant = 'grid',
  withHearts = false,
}: {
  products: ProductCardData[];
  lang: Lang;
  compact?: boolean;
  priorityCount?: number;
  renderHeart?: (p: ProductCardData) => ReactNode;
  variant?: 'grid' | 'list';
  withHearts?: boolean;
}) {
  const heartFor = (p: ProductCardData) =>
    renderHeart ? (
      renderHeart(p)
    ) : withHearts ? (
      <WishlistHeart productId={p.id} lang={lang} />
    ) : null;
  return (
    <ul className={`${s.grid} ${compact ? s.compact : ''} ${variant === 'list' ? s.list : ''}`}>
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard
            product={p}
            lang={lang}
            priority={i < priorityCount}
            heart={heartFor(p)}
            variant={variant === 'list' ? 'list' : 'grid'}
          />
        </li>
      ))}
    </ul>
  );
}
