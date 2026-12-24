'use client';
import { useEffect, useState } from 'react';
import { cx } from '~/components/ui/cx';
import type { TocItem } from './logic';
import s from './pages.module.css';

/** Sticky "On this page" list (desktop). Highlights the heading nearest the top while scrolling. */
export function Toc({ items, label }: { items: TocItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id ?? '');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target.id);
          else seen.delete(e.target.id);
        }
        const first = items.find((i) => seen.has(i.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-120px 0px -60% 0px' },
    );
    for (const i of items) {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className={s.toc} aria-label={label}>
      <p className={s.tocHead}>{label}</p>
      {items.map((i) => (
        <a
          key={i.id}
          href={`#${i.id}`}
          className={cx(active === i.id && s.tocOn)}
          aria-current={active === i.id ? 'location' : undefined}
        >
          {i.text}
        </a>
      ))}
    </nav>
  );
}
