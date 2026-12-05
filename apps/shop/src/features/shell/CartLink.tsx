'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { openCartDrawer } from '~/features/cart/events';

/** Header cart button: opens the cart drawer on >= 768 px, otherwise follows the /cart link (also without JS). */
export function CartLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <Link
      className="bdc-ibtn"
      href={href}
      aria-label={label}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (window.matchMedia('(min-width: 768px)').matches) {
          e.preventDefault();
          openCartDrawer();
        }
      }}
    >
      {children}
    </Link>
  );
}
