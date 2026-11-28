import { ProductCard } from '~/components/ProductCard';
import { Rail, SectionHead } from '~/components/ui';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import type { Lang } from '~/i18n';
import type { ProductCard as Card } from '~/lib/types';
import s from './Product.module.css';

/** Horizontal scroll-snap rail of product cards (similar products). */
export function ProductRow({
  title,
  products,
  lang,
}: {
  title: string;
  products: Card[];
  lang: Lang;
}) {
  if (products.length === 0) return null;
  return (
    <section className={s.sec} aria-label={title}>
      <SectionHead title={title} />
      <Rail label={title} itemWidth="190px" lang={lang}>
        {products.map((c) => (
          <ProductCard
            key={c.id}
            product={c}
            lang={lang}
            heart={<WishlistHeart productId={c.id} lang={lang} />}
          />
        ))}
      </Rail>
    </section>
  );
}
