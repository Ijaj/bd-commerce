'use client';
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';
import { cx } from './cx';
import s from './Tabs.module.css';

export type TabItem = { id: string; label: ReactNode; panel?: ReactNode };

/** Arrow/Home/End navigation shared by Tabs and Segmented: returns the next index or null. */
export function nextIndex(key: string, i: number, n: number, rtl = false): number | null {
  const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === fwd || key === 'ArrowDown') return (i + 1) % n;
  if (key === back || key === 'ArrowUp') return (i - 1 + n) % n;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

/**
 * Tabs with a sliding indicator (`variant="pill"`, default) or an underline (`"line"`).
 * Roving tabindex, Left/Right/Home/End keys. Controlled (`value` + `onChange`) or uncontrolled
 * (`defaultValue`). Items with a `panel` render a tabpanel below; without panels it is just a switcher.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'pill',
  label,
  className,
}: {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: 'pill' | 'line';
  /** Accessible name of the tab list. */
  label: string;
  className?: string;
}) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id ?? '');
  const current = value ?? inner;
  const idx = Math.max(
    0,
    items.findIndex((x) => x.id === current),
  );
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function select(i: number) {
    const it = items[i];
    if (!it) return;
    if (value === undefined) setInner(it.id);
    onChange?.(it.id);
    refs.current[i]?.focus();
  }
  function onKey(e: KeyboardEvent, i: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const n = nextIndex(e.key, i, items.length, rtl);
    if (n === null) return;
    e.preventDefault();
    select(n);
  }

  const active = items[idx];
  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className={cx(s.tabs, variant === 'line' && s.line)}
        style={{ '--n': items.length, '--i': idx } as CSSProperties}
      >
        {variant === 'pill' ? <span className={s.ind} aria-hidden="true" /> : null}
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-t-${it.id}`}
            aria-selected={i === idx}
            aria-controls={it.panel !== undefined ? `${uid}-p-${it.id}` : undefined}
            tabIndex={i === idx ? 0 : -1}
            className={cx(s.tab, i === idx && s.isActive)}
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {it.label}
          </button>
        ))}
      </div>
      {active?.panel !== undefined ? (
        <div role="tabpanel" id={`${uid}-p-${active.id}`} aria-labelledby={`${uid}-t-${active.id}`}>
          {active.panel}
        </div>
      ) : null}
    </div>
  );
}

/** Small segmented control (grid/list toggle, language). Radio-group semantics, sliding indicator. */
export function Segmented({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Array<{ id: string; label: ReactNode; ariaLabel?: string }>;
  value: string;
  onChange: (id: string) => void;
  label: string;
  className?: string;
}) {
  const idx = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  function onKey(e: KeyboardEvent, i: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const n = nextIndex(e.key, i, options.length, rtl);
    const o = n === null ? undefined : options[n];
    if (n === null || !o) return;
    e.preventDefault();
    onChange(o.id);
    refs.current[n]?.focus();
  }
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(s.seg, className)}
      style={{ '--n': options.length, '--i': idx } as CSSProperties}
    >
      <span className={s.segInd} aria-hidden="true" />
      {options.map((o, i) => (
        <button
          key={o.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={i === idx}
          aria-label={o.ariaLabel}
          tabIndex={i === idx ? 0 : -1}
          className={cx(s.segBtn, i === idx && s.isActive)}
          onClick={() => onChange(o.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
