'use client';
/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import type { ReactNode } from 'react';
import type { Lang } from '~/i18n';

export function HScroll({
  ariaLabel,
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
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      data-item={itemWidth}
      className={['bdc-hscroll', className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}
