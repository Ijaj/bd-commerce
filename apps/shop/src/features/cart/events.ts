/* L0 STUB (brief-shop-v2 §4.9): final API. Owner: K. */
export type CartAddedDetail = { qty: number; title?: string };

export const CART_ADDED_EVENT = 'bdc:cart-added';
export const CART_DRAWER_EVENT = 'bdc:cart-drawer';

/** Call after a successful add-to-cart. Header badge bounces (S); drawer or toast follows (K). */
export function notifyCartAdded(d: CartAddedDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CartAddedDetail>(CART_ADDED_EVENT, { detail: d }));
}

/** Open the cart drawer (desktop). */
export function openCartDrawer(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(CART_DRAWER_EVENT));
}
