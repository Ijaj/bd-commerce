'use client';
import { type ReactNode, useState } from 'react';
import { Tabs } from '~/components/ui';
import s from './Picks.module.css';

export type PickTab = { id: string; label: string; panel: ReactNode };

/** Heading row with the tab switch on the right, and the active tab's (server-rendered) panel below. */
export function PicksTabs({
  title,
  tabsLabel,
  tabs,
}: {
  title: string;
  tabsLabel: string;
  tabs: PickTab[];
}) {
  const [id, setId] = useState(tabs[0]?.id ?? '');
  const active = tabs.find((t) => t.id === id) ?? tabs[0];
  return (
    <>
      <div className={s.head}>
        <h2 className={s.title}>{title}</h2>
        {tabs.length > 1 ? (
          <Tabs
            items={tabs.map((t) => ({ id: t.id, label: t.label }))}
            value={id}
            onChange={setId}
            label={tabsLabel}
          />
        ) : null}
      </div>
      {active ? (
        <div role="tabpanel" aria-label={active.label}>
          {active.panel}
        </div>
      ) : null}
    </>
  );
}
