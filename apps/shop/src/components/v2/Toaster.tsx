'use client';
/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Lang } from '~/i18n';
import { TOAST_EVENT, type ToastInput } from './toast';

type Item = ToastInput & { id: number };

export function Toaster(_: { lang: Lang }) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    let n = 0;
    const on = (e: Event) => {
      const t = (e as CustomEvent<ToastInput>).detail;
      const id = ++n;
      setItems((xs) => [...xs.slice(-2), { ...t, id }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), t.ms ?? 3500);
    };
    window.addEventListener(TOAST_EVENT, on);
    return () => window.removeEventListener(TOAST_EVENT, on);
  }, []);
  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 80,
        left: 0,
        right: 0,
        display: 'grid',
        justifyItems: 'center',
        gap: 8,
        zIndex: 90,
        pointerEvents: 'none',
      }}
    >
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          style={{
            pointerEvents: 'auto',
            background: 'var(--bdc-ink)',
            color: 'var(--bdc-bg)',
            padding: '10px 14px',
            borderRadius: 12,
          }}
        >
          {t.message} {t.action ? <Link href={t.action.href}>{t.action.label}</Link> : null}
        </div>
      ))}
    </div>
  );
}
