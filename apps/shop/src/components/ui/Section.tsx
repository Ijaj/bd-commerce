'use client';
import Link from 'next/link';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '~/i18n';
import { cx } from './cx';
import { Icon } from './Icon';
import s from './Section.module.css';
import { kit } from './strings';

/** Section heading row: title (+ subtitle) on the left, optional "see all" link and/or custom actions on the right. */
export function SectionHead({
  title,
  sub,
  href,
  linkLabel,
  as: Tag = 'h2',
  children,
  className,
}: {
  title: ReactNode;
  sub?: ReactNode;
  href?: string;
  linkLabel?: string;
  as?: 'h1' | 'h2' | 'h3';
  /** Extra controls on the right (tabs, countdown). */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.head, className)}>
      <div className={s.headText}>
        <Tag className={s.title}>{title}</Tag>
        {sub ? <p className={s.sub}>{sub}</p> : null}
      </div>
      {children}
      {href && linkLabel ? (
        <Link href={href} className={s.all}>
          {linkLabel}
          <Icon name="arrowR" size={16} />
        </Link>
      ) : null}
    </div>
  );
}

/**
 * Horizontal scroller with scroll-snap. On desktop it shows prev/next arrows (hidden at the ends).
 * Children are the items; each gets `itemWidth` (any CSS width, default 220px). Keyboard users scroll
 * with the arrow buttons or by tabbing into items.
 */
export function Rail({
  children,
  label,
  itemWidth = '220px',
  lang,
  className,
}: {
  children: ReactNode;
  /** Accessible name of the scroll region. */
  label: string;
  itemWidth?: string;
  lang?: Lang;
  className?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const t = kit(lang);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 1,
      end: Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft) <= 1,
    });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  function go(dir: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.85, behavior: 'smooth' });
  }

  const items = Array.isArray(children) ? children : [children];
  return (
    <div className={cx(s.rail, className)}>
      <ul
        ref={track}
        className={s.track}
        aria-label={label}
        style={{ '--item-w': itemWidth } as React.CSSProperties}
        onScroll={measure}
      >
        {items.map((c, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static slot list
          <li key={i} className={s.item}>
            {c}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={cx(s.arrow, s.prev, edge.start && s.isHidden)}
        aria-label={t.prev}
        onClick={() => go(-1)}
        tabIndex={edge.start ? -1 : 0}
      >
        <Icon name="chevL" size={20} />
      </button>
      <button
        type="button"
        className={cx(s.arrow, s.next, edge.end && s.isHidden)}
        aria-label={t.next}
        onClick={() => go(1)}
        tabIndex={edge.end ? -1 : 0}
      >
        <Icon name="chevR" size={20} />
      </button>
    </div>
  );
}
