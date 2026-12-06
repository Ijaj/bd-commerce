import type { IconName } from '~/components/Icon';
import type { CategoryNode } from '~/lib/types';

const TINTS = ['indigo', 'teal', 'amber', 'rose', 'sky', 'lime', 'violet', 'slate'] as const;

/** Tint class (`bdc-tint-*`) for the n-th top-level category. */
export function tintClass(i: number): string {
  return `bdc-tint-${TINTS[i % TINTS.length]}`;
}

const RULES: [RegExp, IconName][] = [
  [/phone|mobile|tablet/, 'smartphone'],
  [/laptop|computer|\bpc\b/, 'laptop'],
  [/\btv\b|television|audio|speaker/, 'tv'],
  [/headphone|earphone|earbud/, 'headphones'],
  [/watch/, 'watch'],
  [/saree|sari|women|ladies/, 'saree'],
  [/shirt|fashion|cloth|panjabi|\bmen\b|apparel/, 'shirt'],
  [/kitchen|cook|rice/, 'pot'],
  [/appliance|kettle|blender/, 'kettle'],
  [/\biron\b/, 'iron'],
  [/light|bulb|lamp/, 'bulb'],
  [/solar|panel/, 'solar'],
  [/inverter|ips|battery|power/, 'inverter'],
  [/sofa|furniture|home|living|decor/, 'sofa'],
  [/baby|kid|toy|child/, 'baby'],
  [/bottle|flask/, 'bottle'],
  [/beauty|cosmetic|skin|makeup|care/, 'beauty'],
  [/grocer|food|fruit|vegetable|rice|snack/, 'apple'],
  [/\bpet\b|cat|dog/, 'paw'],
  [/electronic|gadget|device/, 'bolt'],
];

/** Picks a category glyph from the slug/English name (used when the category has no uploaded icon). */
export function categoryGlyph(c: Pick<CategoryNode, 'slug' | 'nameEn'>): IconName {
  const hay = `${c.slug} ${c.nameEn}`.toLowerCase().replace(/-/g, ' ');
  for (const [re, name] of RULES) if (re.test(hay)) return name;
  return 'tag';
}
