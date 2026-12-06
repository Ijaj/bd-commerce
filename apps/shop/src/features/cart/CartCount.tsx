'use client';
import { localizeDigits } from '@bdc/i18n';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '~/features/account/session';
import { dict, type Lang } from '~/i18n';
import { mayHaveCart, refreshCart, useCart } from './store';

/**
 * Cart badge (v2 `bdc-ibtn__badge`). Loads the count once per page load when this browser may have a cart,
 * and again when the visitor logs in or out (the guest cart is merged into the account cart).
 * Bounces when `bdc:cart-added` fires (alternating is-bump-a / is-bump-b so the animation restarts).
 */
export function CartCount({ lang, className }: { lang: Lang; className?: string }) {
  const cart = useCart();
  const { ready, me } = useSession();
  const userId = me?.id ?? null;
  const [bump, setBump] = useState<'' | 'is-bump-a' | 'is-bump-b'>('');
  const flip = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: userId is the trigger, not a value read inside
  useEffect(() => {
    if (ready && mayHaveCart()) void refreshCart();
  }, [ready, userId]);
  useEffect(() => {
    const on = () => {
      flip.current = !flip.current;
      setBump(flip.current ? 'is-bump-a' : 'is-bump-b');
    };
    window.addEventListener('bdc:cart-added', on);
    return () => window.removeEventListener('bdc:cart-added', on);
  }, []);
  const n = cart?.count ?? 0;
  if (n <= 0) return null;
  return (
    <span className={`bdc-ibtn__badge ${bump} ${className ?? ''}`}>
      <span className="bdc-sr">{dict(lang).shell.cart}: </span>
      {localizeDigits(n, lang)}
    </span>
  );
}
