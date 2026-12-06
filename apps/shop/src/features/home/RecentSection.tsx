'use client';
import { useEffect, useState } from 'react';
import { ProductCard } from '~/components/ProductCard';
import { HScroll } from '~/components/v2/HScroll';
import { Reveal } from '~/components/v2/Reveal';
import { SectionHead } from '~/components/v2/SectionHead';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { dict, type Lang } from '~/i18n';
import type { ProductCard as Card } from '~/lib/types';
import { loadCards } from './cards';
import s from './RecentSection.module.css';
import { clearRecent, readRecentIds } from './recent';

/**
 * "Recently viewed" band (ids from localStorage, written by the product page). Renders nothing for a
 * first visit, so there is no empty heading and no layout jump.
 */
export function RecentSection({ lang }: { lang: Lang }) {
  const t = dict(lang).v2.home;
  const [items, setItems] = useState<Card[]>([]);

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
    <Reveal as="section" className="bdc-wrap" aria-labelledby="h-recent">
      <SectionHead
        id="h-recent"
        title={t.recentTitle}
        extra={
          <button
            type="button"
            className={s.clear}
            onClick={() => {
              clearRecent();
              setItems([]);
            }}
          >
            {t.recentClear}
          </button>
        }
      />
      <HScroll ariaLabel={t.recentLabel} lang={lang} itemWidth="compact">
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
    </Reveal>
  );
}
