/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import type { Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';

export function StockBar({
  remaining,
  total,
  lang,
}: {
  remaining: number;
  total: number;
  lang: Lang;
  size?: 'sm' | 'md';
}) {
  if (total <= 0) return null;
  const pct = Math.min(100, Math.max(0, Math.round(((total - remaining) / total) * 100)));
  return (
    <span>
      <progress max={100} value={pct} />
      <span>
        {lang === 'bn' ? `${localizeDigits(String(pct), lang)}% বিক্রি` : `${pct}% claimed`}
      </span>
    </span>
  );
}
