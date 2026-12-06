/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
export type ToastInput = {
  message: string;
  tone?: 'ok' | 'info' | 'warn' | 'err';
  action?: { label: string; href: string };
  /** Default 3500. */
  ms?: number;
};

export const TOAST_EVENT = 'bdc:toast';

/** Show a toast (client only). Rendered by <Toaster/> mounted once in the layout. */
export function toast(t: ToastInput): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ToastInput>(TOAST_EVENT, { detail: t }));
}
