import { dict, fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import s from './StockBar.module.css';

/**
 * "X% claimed" bar for flash items (and low-stock hints). `remaining` of `total` units are left.
 * Hides when total <= 0. "Only N left" shows at <= 10 units left (md size only).
 */
export function StockBar({
  remaining,
  total,
  lang,
  size = 'md',
}: {
  remaining: number;
  total: number;
  lang: Lang;
  size?: 'sm' | 'md';
}) {
  if (total <= 0) return null;
  const t = dict(lang).v2.card;
  const left = Math.min(total, Math.max(0, remaining));
  const pct = Math.min(100, Math.max(0, Math.round(((total - left) / total) * 100)));
  const low = size === 'md' && left > 0 && left <= 10;
  return (
    <div className={`bdc-stock ${s.stock} ${size === 'sm' ? s.sm : ''}`}>
      <div
        className="bdc-stock__bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={fmt(t.claimed, { n: localizeDigits(pct, lang) })}
      >
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="bdc-stock__txt">
        <span>{fmt(t.claimed, { n: localizeDigits(pct, lang) })}</span>
        {low ? <b>{fmt(t.onlyLeft, { n: localizeDigits(left, lang) })}</b> : null}
      </div>
    </div>
  );
}
