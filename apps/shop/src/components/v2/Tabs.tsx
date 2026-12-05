'use client';
import { type CSSProperties, type KeyboardEvent, useId, useRef } from 'react';
import s from './Tabs.module.css';

/**
 * Controlled tab list (shop-v2 board "Tabs"): pill style with a sliding indicator (default) or `line`
 * style (underline). role=tablist, roving tabindex, Left/Right/Home/End move and select.
 * Each tab button has id `<prefix>-<tabId>` and `aria-controls="<prefix>-panel"`; pass the same `panelId`
 * to the panel element if you want the link (`aria-labelledby` on the panel is the caller's job).
 */
export function Tabs({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
  variant = 'pill',
  panelId,
}: {
  tabs: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
  variant?: 'pill' | 'line';
  panelId?: string;
}) {
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    tabs.findIndex((t) => t.id === value),
  );

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    let next = -1;
    if (dir) next = (index + dir + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const t = tabs[next];
    if (!t) return;
    onChange(t.id);
    refs.current[next]?.focus();
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard handled on the tablist (roving tabindex)
    <div
      role="tablist"
      aria-label={ariaLabel}
      tabIndex={-1}
      onKeyDown={onKey}
      className={[
        s.tabs,
        variant === 'line' ? s.line : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--n': tabs.length, '--i': index } as CSSProperties}
    >
      {variant === 'pill' ? <span className={s.ind} aria-hidden="true" /> : null}
      {tabs.map((t, i) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${uid}-${t.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={panelId}
            tabIndex={on ? 0 : -1}
            className={`${s.tab} ${on ? s.active : ''}`}
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
