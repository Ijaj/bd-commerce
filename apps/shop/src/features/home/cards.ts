import type { ProductCard } from '~/lib/types';

// Same ids -> one request, even when several recent rows are on the page.
const cache = new Map<string, Promise<ProductCard[]>>();

/** Cards for recently viewed ids (browser only). Fails soft to []. */
export function loadCards(ids: string[]): Promise<ProductCard[]> {
  const key = ids.join(',');
  let p = cache.get(key);
  if (!p) {
    p = fetch(`/v1/public/products/cards?ids=${key}`)
      .then((r) => (r.ok ? (r.json() as Promise<ProductCard[]>) : []))
      .catch(() => []);
    cache.set(key, p);
  }
  return p;
}
