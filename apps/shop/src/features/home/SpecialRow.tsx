'use client';
import { useEffect, useState } from 'react';
import { ProductCard } from '~/components/ProductCard';
import { HScroll } from '~/components/v2/HScroll';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import type { Lang } from '~/i18n';
import type { ProductCard as ProductCardData } from '~/lib/types';
import { loadCards } from './cards';
import type { RowKind } from './logic';
import { readRecentIds } from './recent';
import s from './SpecialRow.module.css';

function RecentRow({ lang, title }: { lang: Lang; title: string }) {
  const [items, setItems] = useState<ProductCardData[]>([]);
  useEffect(() => {
    const ids = readRecentIds();
    if (ids.length === 0) return;
    let live = true;
    loadCards(ids).then((c) => live && setItems(c));
    return () => {
      live = false;
    };
  }, []);
  if (items.length === 0) return null;
  return (
    <section className={s.band} aria-label={title}>
      <h3 className={s.title}>{title}</h3>
      <HScroll ariaLabel={title} lang={lang} itemWidth="compact">
        {items.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            lang={lang}
            variant="compact"
            sizes="(max-width: 767px) 40vw, 160px"
            heart={<WishlistHeart productId={p.id} lang={lang} />}
          />
        ))}
      </HScroll>
    </section>
  );
}

/**
 * Row between product groups (Q18). `recent` reads localStorage on the client and renders
 * nothing when empty. `flash` and `event` are placeholders for step 6 (no data yet, render nothing).
 */
export function SpecialRow({
  kind,
  lang,
  recentTitle,
}: {
  kind: RowKind;
  lang: Lang;
  recentTitle: string;
}) {
  if (kind === 'recent') return <RecentRow lang={lang} title={recentTitle} />;
  return null;
}
