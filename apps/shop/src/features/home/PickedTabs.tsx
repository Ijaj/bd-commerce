'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Reveal } from '~/components/v2/Reveal';
import { SectionHead } from '~/components/v2/SectionHead';
import { GridSkeleton } from '~/components/v2/Skeleton';
import { Tabs } from '~/components/v2/Tabs';
import { dict, type Lang } from '~/i18n';
import type { ProductCard } from '~/lib/types';
import { HomeGrid } from './HomeGrid';
import { PICKED_QUERY, type TabId } from './logic';
import s from './Picked.module.css';

type Slot = { status: 'loading' | 'ready' | 'error'; items: ProductCard[] };

/**
 * "Picked for you": three tabs over the product listing. The first tab arrives server-rendered (cards
 * in the HTML); the others load on first click (skeleton, then cards) and are kept for later switches.
 */
export function PickedTabs({ lang, initial }: { lang: Lang; initial: ProductCard[] }) {
  const t = dict(lang).v2.home;
  const [tab, setTab] = useState<TabId>('new');
  const [data, setData] = useState<Partial<Record<TabId, Slot>>>({
    new: { status: 'ready', items: initial },
  });
  const inflight = useRef(new Set<TabId>());

  const load = useCallback(async (id: TabId) => {
    if (inflight.current.has(id)) return;
    inflight.current.add(id);
    setData((d) => ({ ...d, [id]: { status: 'loading', items: [] } }));
    try {
      const res = await fetch(`/v1/public/products?${new URLSearchParams(PICKED_QUERY[id])}`);
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { items: ProductCard[] };
      setData((d) => ({ ...d, [id]: { status: 'ready', items: body.items } }));
    } catch {
      setData((d) => ({ ...d, [id]: { status: 'error', items: [] } }));
    } finally {
      inflight.current.delete(id);
    }
  }, []);

  // The first tab came empty from the server (API hiccup): try once in the browser.
  useEffect(() => {
    if (initial.length === 0) void load('new');
  }, [initial.length, load]);

  const pick = (id: string) => {
    const next = id as TabId;
    setTab(next);
    if (!data[next] || data[next]?.status === 'error') void load(next);
  };

  const slot = data[tab];
  const tabs = [
    { id: 'new', label: t.tabNew },
    { id: 'popular', label: t.tabPopular },
    { id: 'under', label: t.tabUnder },
  ];

  return (
    <Reveal as="section" className="bdc-wrap" aria-labelledby="h-picked">
      <div className={s.head}>
        <SectionHead
          id="h-picked"
          title={t.pickedTitle}
          extra={<Tabs tabs={tabs} value={tab} onChange={pick} ariaLabel={t.tabsLabel} />}
        />
      </div>
      <div role="tabpanel" aria-busy={!slot || slot.status === 'loading'}>
        {!slot || slot.status === 'loading' ? (
          <GridSkeleton count={8} />
        ) : slot.status === 'error' ? (
          <div className={s.note} role="alert">
            <p>{t.tabError}</p>
            <button type="button" className="bdc-btn bdc-btn--soft" onClick={() => load(tab)}>
              {t.tabRetry}
            </button>
          </div>
        ) : slot.items.length === 0 ? (
          <p className={s.note}>{t.tabEmpty}</p>
        ) : (
          <HomeGrid products={slot.items} lang={lang} capped />
        )}
      </div>
    </Reveal>
  );
}
