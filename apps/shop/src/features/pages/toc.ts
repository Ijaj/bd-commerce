/** Adds `id="s<n>"` to the `<h2>` tags of a (sanitized) CMS body and returns the outline for the TOC. */
export function withToc(html: string): { html: string; toc: { id: string; text: string }[] } {
  const toc: { id: string; text: string }[] = [];
  const out = html.replace(
    /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (_m, attrs: string | undefined, inner: string) => {
      const id = `s${toc.length}`;
      const text = inner
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      toc.push({ id, text });
      const rest = (attrs ?? '').replace(/\sid="[^"]*"/i, '');
      return `<h2${rest} id="${id}">${inner}</h2>`;
    },
  );
  return { html: out, toc };
}
