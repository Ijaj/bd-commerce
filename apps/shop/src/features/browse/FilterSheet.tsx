'use client';
import { type ReactNode, useState } from 'react';
import { BottomSheet, Button, Icon, Segmented } from '~/components/ui';
import type { Lang } from '~/i18n';
import s from './Listing.module.css';

/**
 * Layout shell of a listing page: filter sidebar (>= 1100px) or bottom sheet (phones/tablets) next to the
 * results, plus the grid/list switch (CSS only: it sets `data-view` on the results). The filters are plain GET
 * forms rendered on the server (they work without JS); this client part opens the sheet and makes the sidebar
 * apply on change.
 */
export function FilterSheet({
  aside,
  sheet,
  count,
  sort,
  children,
  activeCount,
  clearHref,
  lang,
  labels,
}: {
  aside: ReactNode;
  sheet: ReactNode;
  count: ReactNode;
  sort: ReactNode;
  children: ReactNode;
  activeCount: number;
  clearHref: string | null;
  lang: Lang;
  labels: {
    filter: string;
    filters: string;
    clear: string;
    show: string;
    view: string;
    grid: string;
    list: string;
  };
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  return (
    <div className={s.layout}>
      <aside
        className={s.filters}
        aria-label={labels.filters}
        onChange={(e) => (e.target as HTMLElement).closest('form')?.requestSubmit()}
      >
        {aside}
      </aside>
      <section className={s.main}>
        <div className={s.bar}>
          <Button
            variant="outline"
            size="sm"
            className={s.filterBtn}
            aria-haspopup="dialog"
            aria-expanded={open}
            iconLeft={<Icon name="filter" size={16} />}
            onClick={() => setOpen(true)}
          >
            {labels.filter}
            {activeCount > 0 ? <span className={s.fc}>{activeCount}</span> : null}
          </Button>
          {count}
          <span className={s.spacer} />
          {sort}
          <Segmented
            label={labels.view}
            value={view}
            onChange={(id) => setView(id === 'list' ? 'list' : 'grid')}
            options={[
              { id: 'grid', label: <Icon name="grid" size={18} />, ariaLabel: labels.grid },
              { id: 'list', label: <Icon name="list" size={18} />, ariaLabel: labels.list },
            ]}
          />
        </div>
        <div className={s.results} data-view={view}>
          {children}
        </div>
      </section>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        label={labels.filters}
        title={labels.filters}
        lang={lang}
        footer={
          <>
            {clearHref ? (
              <Button href={clearHref} variant="outline" rel="nofollow">
                {labels.clear}
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" form="filters-sheet" variant="primary">
              {labels.show}
            </Button>
          </>
        }
      >
        {sheet}
      </BottomSheet>
    </div>
  );
}
