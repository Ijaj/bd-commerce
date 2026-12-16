'use client';
import { type ReactNode, useEffect, useState } from 'react';
import { Icon } from '~/components/Icon';
import { ProductGrid } from '~/components/ProductGrid';
import s from './Listing.module.css';

const KEY = 'bdc_view';

/** Active-filter chips (server-rendered, passed as children) + grid/list toggle + the result grid. */
export function ResultsView({
  products,
  lang,
  chips,
  labels,
}: {
  products: Parameters<typeof ProductGrid>[0]['products'];
  lang: Parameters<typeof ProductGrid>[0]['lang'];
  chips: ReactNode;
  labels: { view: string; grid: string; list: string };
}) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === 'list') setView('list');
    } catch {}
  }, []);
  function pick(v: 'grid' | 'list') {
    setView(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  }
  return (
    <>
      <div className={s.viewRow}>
        {chips}
        <span className={s.viewTog} role="group" aria-label={labels.view}>
          <button
            type="button"
            className={view === 'grid' ? s.on : undefined}
            aria-label={labels.grid}
            aria-pressed={view === 'grid'}
            onClick={() => pick('grid')}
          >
            <Icon name="grid" size={18} />
          </button>
          <button
            type="button"
            className={view === 'list' ? s.on : undefined}
            aria-label={labels.list}
            aria-pressed={view === 'list'}
            onClick={() => pick('list')}
          >
            <Icon name="list" size={18} />
          </button>
        </span>
      </div>
      <ProductGrid
        products={products}
        lang={lang}
        compact
        priorityCount={4}
        variant={view}
        withHearts
      />
    </>
  );
}
