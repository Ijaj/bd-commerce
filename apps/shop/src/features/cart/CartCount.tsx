'use client';
import { localizeDigits } from '@bdc/i18n';
import { useEffect } from 'react';
import { IconButton } from '~/components/ui/Button';
import { Icon } from '~/components/ui/Icon';
import { useSession } from '~/features/account/session';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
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
 * Header cart button with the bouncing badge. It stays a plain link to /cart for now.
 * The wrapper carries the hook the cart drawer (wave 3, agent C) attaches to.
 */
export function HeaderCart({ lang }: { lang: Lang }) {
  const n = useCartCount();
  const d = dict(lang).shell;
  return (
    // data-cart-drawer-trigger: agent C intercepts clicks on this wrapper to open the cart drawer
    <span data-cart-drawer-trigger="" style={{ display: 'contents' }}>
      <IconButton
        href={href(lang, '/cart')}
        label={d.cart}
        badge={n > 0 ? localizeDigits(n, lang) : undefined}
      >
        <Icon name="cart" size={22} />
      </IconButton>
    </span>
  );
}
