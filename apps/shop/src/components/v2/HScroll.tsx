'use client';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import s from './HScroll.module.css';

/**
 * Scroll-snap row (rails, flash block, similar products, recently viewed). Touch/trackpad scroll,
 * keyboard scrollable (focusable region, arrow keys), and prev/next buttons at >= 1024 px when
 * the row overflows. `itemWidth` picks the column width: card (product cards), compact (recently viewed),
 * chip (auto width), tile (category tiles).
 */
export function HScroll({
  ariaLabel,
  lang,
  children,
  className,
  itemWidth = 'card',
}: {
  ariaLabel: string;
  lang: Lang;
  children: ReactNode;
  className?: string;
  itemWidth?: 'card' | 'compact' | 'chip' | 'tile';
}) {
  const t = dict(lang).v2.card;
  const ref = useRef<HTMLDivElement>(null);
  const [can, setCan] = useState({ prev: false, next: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    setCan((c) => {
      const n = { prev: x > 4, next: max > 4 && x < max - 4 };
      return c.prev === n.prev && c.next === n.next ? c : n;
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    ro?.observe(el);
    for (const c of Array.from(el.children)) ro?.observe(c);
    return () => {
      el.removeEventListener('scroll', measure);
      ro?.disconnect();
    };
  }, [measure]);

  function by(dir: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: smooth ? 'smooth' : 'auto' });
  }

  return (
    <div className={`${s.wrap} ${className ?? ''}`}>
      <div
        ref={ref}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard focusable
        tabIndex={0}
        role="region"
        aria-label={ariaLabel}
        data-item={itemWidth}
        className={`bdc-hscroll ${s.row}`}
      >
        {children}
      </div>
      <button
        type="button"
        className={`${s.nav} ${s.prev}`}
        aria-label={t.scrollPrev}
        hidden={!can.prev}
        onClick={() => by(-1)}
      >
        <Icon name="chevron-left" size={20} />
      </button>
      <button
        type="button"
        className={`${s.nav} ${s.next}`}
        aria-label={t.scrollNext}
        hidden={!can.next}
        onClick={() => by(1)}
      >
        <Icon name="chevron-right" size={20} />
      </button>
    </div>
  );
}
