import type { Lang } from '~/i18n';
import { pick } from '~/i18n';
import type { FooterPage, StaticPage } from './data';

/** Title in the shopper's language; Bangla falls back to English when not translated. */
export const pageTitle = (lang: Lang, p: FooterPage) => pick(lang, p.titleEn, p.titleBn);

/** Body in the shopper's language, falling back to the other language when this one is empty. */
export function pageBody(lang: Lang, p: Pick<StaticPage, 'bodyHtmlEn' | 'bodyHtmlBn'>): string {
  const [first, second] =
    lang === 'bn' ? [p.bodyHtmlBn, p.bodyHtmlEn] : [p.bodyHtmlEn, p.bodyHtmlBn];
  return first?.trim() ? first : (second ?? '');
}

export type TocItem = { id: string; text: string };

const H2 = /<h2(?:\s[^>]*)?>([\s\S]*?)<\/h2>/gi;

/** Plain text of an HTML fragment (tags dropped, entities left as they are for the browser). */
const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Gives every `<h2>` of the (API-sanitised) body a stable id `s0, s1, ...` and returns the
 * headings for a table of contents. Other attributes on the heading are dropped.
 */
export function withToc(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const out = html.replace(H2, (_m, inner: string) => {
    const id = `s${toc.length}`;
    toc.push({ id, text: stripTags(inner) });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
}

/** "12 Nov 2026" / Bangla digits, in Dhaka time. */
export function pageDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    dateStyle: 'medium',
    timeZone: 'Asia/Dhaka',
  }).format(new Date(iso));
}
