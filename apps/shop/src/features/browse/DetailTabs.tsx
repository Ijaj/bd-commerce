'use client';
import { type ReactNode, useState } from 'react';
import { Tabs } from '~/components/ui';
import s from './DetailTabs.module.css';

export type DetailTab = { id: string; label: string; content: ReactNode };

/**
 * Description / specifications / delivery tabs. Every panel is rendered (the inactive ones `hidden`) so the
 * server-rendered description stays in the HTML for crawlers; only the visibility switches on the client.
 */
export function DetailTabs({ tabs, label }: { tabs: DetailTab[]; label: string }) {
  const [id, setId] = useState(tabs[0]?.id ?? '');
  return (
    <div className={s.tabs}>
      <Tabs
        variant="line"
        label={label}
        value={id}
        onChange={setId}
        items={tabs.map((t) => ({ id: t.id, label: t.label }))}
      />
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          aria-label={t.label}
          hidden={t.id !== id}
          className={s.panel}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
