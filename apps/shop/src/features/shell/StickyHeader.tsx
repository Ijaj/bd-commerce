'use client';
import { type ReactNode, useEffect, useRef } from 'react';
import s from '~/components/shell/Header.module.css';

/**
 * Sticky header shell. After 64 px of scroll it gets `is-condensed` (shadow + smaller logo). Only paint
 * properties change, so the header keeps its height and nothing below it moves (no CLS).
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      el.classList.toggle(s.condensed ?? 'is-condensed', window.scrollY > 64);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <header ref={ref} className={s.hdr}>
      {children}
    </header>
  );
}
