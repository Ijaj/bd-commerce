/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import type { ReactNode } from 'react';

/**
 * Scroll reveal. v2 does it in CSS only (`animation-timeline: view()`, progressive; off under reduced motion),
 * so this is a server component that applies `bdc-reveal` or, with `stagger`, `bdc-reveal-kids`.
 */
export function Reveal({
  as: Tag = 'div',
  stagger = false,
  className,
  children,
  ...aria
}: {
  as?: 'section' | 'div' | 'ul';
  stagger?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  children: ReactNode;
}) {
  const cls = [stagger ? 'bdc-reveal-kids' : 'bdc-reveal', className].filter(Boolean).join(' ');
  return (
    <Tag className={cls} {...aria}>
      {children}
    </Tag>
  );
}
