'use client';
import { localizeDigits } from '@bdc/i18n';
import { type MouseEvent, useEffect, useState } from 'react';
import { IconButton } from '~/components/ui/Button';
import { Icon } from '~/components/ui/Icon';
import { useSession } from '~/features/account/session';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { CartDrawer } from './CartDrawer';
import s from './CartCount.module.css';
import { mayHaveCart, refreshCart, useCart } from './store';

/**
 * Item count of the cart. Loads the count once per page load when this browser may have a cart,
 * and again when the visitor logs in or out (the guest cart is merged into the account cart).
 */
export function useCartCount(): number {
  const cart = useCart();
  const { ready, me } = useSession();
  const userId = me?.id ?? null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: userId is the trigger, not a value read inside
  useEffect(() => {
    if (ready && mayHaveCart()) void refreshCart();
  }, [ready, userId]);
  return cart?.count ?? 0;
}

/** Bare count badge (bottom nav passes its own class); renders nothing for an empty cart. */
export function CartCount({ lang, className }: { lang: Lang; className?: string }) {
  const n = useCartCount();
  if (n <= 0) return null;
  return (
    <span className={className ?? s.cnt}>
      <span className="sr-only">{dict(lang).shell.cart}: </span>
      {localizeDigits(n, lang)}
    </span>
  );
}

/**
 * Header cart button with the bouncing badge. It is a real link to /cart (works without JS); a plain
 * click opens the cart drawer instead, except on the cart and checkout pages where the link just navigates.
 * The wrapper carries `data-cart-drawer-trigger`. The capture handler runs before the link's own, so
 * preventing default there stops the navigation.
 */
export function HeaderCart({ lang }: { lang: Lang }) {
  const n = useCartCount();
  const [open, setOpen] = useState(false);
  const d = dict(lang).shell;

  function onClickCapture(e: MouseEvent<HTMLSpanElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    if (!(e.target as HTMLElement).closest('a')) return;
    if (/^(\/bn)?\/(cart|checkout)\/?$/.test(window.location.pathname)) return;
    e.preventDefault();
    setOpen(true);
  }

  return (
    <>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: only intercepts clicks of the link inside; the link stays keyboard-operable */}
      <span data-cart-drawer-trigger="" style={{ display: 'contents' }} onClickCapture={onClickCapture}>
        <IconButton
          href={href(lang, '/cart')}
          label={d.cart}
          badge={n > 0 ? localizeDigits(n, lang) : undefined}
        >
          <Icon name="cart" size={22} />
        </IconButton>
      </span>
      <CartDrawer lang={lang} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
