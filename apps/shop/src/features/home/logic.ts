import type { Lang } from '~/i18n';
import { href } from '~/i18n/routing';

/** Q18 fallback when the API does not tell us (home_feed.specialRowEvery default). */
export const DEFAULT_ROW_EVERY = 12;
export const FEED_LIMIT = 24;

export type RowKind = 'flash' | 'recent' | 'event';
const ROW_KINDS: RowKind[] = ['flash', 'recent', 'event'];

/** Which special row sits after the n-th group of products (0-based). Rotates flash, recent, event. */
export function rowKind(slot: number): RowKind {
  return ROW_KINDS[slot % ROW_KINDS.length] as RowKind;
}

/** Splits into consecutive groups of `size`; the last group may be shorter. */
export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Black or white text for a hex background (chip colour set by the admin). */
export function readableOn(hex: string | null | undefined): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return 'var(--on-primary)';
  const n = Number.parseInt(m[1] as string, 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return l > 0.4 ? '#1e1b3a' : '#fff';
}

/** Admin slide link -> router href. Internal paths get the language prefix. */
export function slideLink(
  lang: Lang,
  url: string | null,
): { href: string; external: boolean } | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return { href: url, external: true };
  if (!url.startsWith('/')) return null;
  const already = url === '/bn' || url.startsWith('/bn/');
  return { href: already ? url : href(lang, url), external: false };
}

/** Ids from the `bdc_recent` localStorage value. Tolerates ["id"] and [{id}] shapes. */
export function parseRecent(raw: string | null, max = 12): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    const ids = v
      .map((x) => (typeof x === 'string' ? x : (x as { id?: unknown } | null)?.id))
      .filter((x): x is string => typeof x === 'string' && x.length > 0);
    return ids.slice(0, max);
  } catch {
    return [];
  }
}

/** JSON-LD must not close the script tag early. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export const TINTS = ['indigo', 'teal', 'amber', 'rose', 'sky', 'lime', 'violet', 'slate'] as const;
export const tintAt = (i: number) => `bdc-tint-${TINTS[i % TINTS.length]}`;

export type Glyph =
  | 'smartphone'
  | 'laptop'
  | 'tv'
  | 'shirt'
  | 'saree'
  | 'pot'
  | 'kettle'
  | 'iron'
  | 'bulb'
  | 'solar'
  | 'inverter'
  | 'headphones'
  | 'watch'
  | 'sofa'
  | 'baby'
  | 'bottle'
  | 'beauty'
  | 'apple'
  | 'paw'
  | 'grid';

const GLYPHS: [RegExp, Glyph][] = [
  [/phone|mobile|tablet/, 'smartphone'],
  [/laptop|computer|pc\b/, 'laptop'],
  [/\btv\b|television|monitor/, 'tv'],
  [/saree|sari|ethnic/, 'saree'],
  [/fashion|cloth|wear|shirt|panjabi|men|women|apparel/, 'shirt'],
  [/kitchen|cook|pot\b|appliance/, 'pot'],
  [/kettle|blender/, 'kettle'],
  [/iron\b/, 'iron'],
  [/light|bulb|led\b|lamp/, 'bulb'],
  [/solar|panel/, 'solar'],
  [/inverter|ips|battery|power/, 'inverter'],
  [/audio|headphone|speaker|earbud/, 'headphones'],
  [/watch|wearable/, 'watch'],
  [/furniture|sofa|home|living|decor/, 'sofa'],
  [/baby|kid|toy|diaper|child/, 'baby'],
  [/bottle|drink|beverage/, 'bottle'],
  [/beauty|cosmetic|skin|care|health/, 'beauty'],
  [/grocer|food|fruit|snack/, 'apple'],
  [/pet|cat|dog/, 'paw'],
  [/electro|gadget/, 'smartphone'],
];

/** Icon glyph for a category (the API sends only uploaded icon images, so we guess from the name). */
export function glyphFor(slug: string, nameEn: string): Glyph {
  const key = `${slug} ${nameEn}`.toLowerCase();
  for (const [re, g] of GLYPHS) if (re.test(key)) return g;
  return 'grid';
}

export type TabId = 'new' | 'popular' | 'under';
export const PICKED_LIMIT = 12;
/** Query per "Picked for you" tab (maxPrice is paisa: ৳1,000). */
export const PICKED_QUERY: Record<TabId, Record<string, string>> = {
  new: { sort: 'newest', limit: String(PICKED_LIMIT) },
  popular: { sort: 'popular', limit: String(PICKED_LIMIT) },
  under: { sort: 'popular', maxPrice: '100000', limit: String(PICKED_LIMIT) },
};
