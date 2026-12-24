import type { ElementType, ReactNode } from 'react';
import { cx } from './cx';
import s from './Reveal.module.css';

/**
 * Scroll-reveal wrapper (CSS scroll-driven animation; browsers without support, and reduced-motion users,
 * just see the content). `stagger` reveals the direct children one after another instead of the box itself.
 */
export function Reveal({
  as: Tag = 'div',
  stagger = false,
  className,
  children,
}: {
  as?: ElementType;
  stagger?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cx(stagger ? s.kids : s.reveal, className)}>{children}</Tag>;
}
