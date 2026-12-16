/* L0 STUB (brief-shop-v2 §4.9): final API. Owner: S. */
export const MENU_EVENT = 'bdc:menu';

/** Open the mobile category/menu drawer. */
export function openMenu(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(MENU_EVENT));
}
