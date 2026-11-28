import type { CSSProperties } from 'react';
import { cx } from './cx';
import s from './Skeleton.module.css';

/** Shimmering placeholder block. `variant`: line (12px), media (square image), btn (40px pill), block (free; set `width`/`height`). */
export function Skeleton({
  variant = 'line',
  width,
  height,
  className,
}: {
  variant?: 'line' | 'media' | 'btn' | 'block';
  width?: string | number;
  height?: string | number;
  className?: string;
}) {
  const style: CSSProperties = {};
  if (width !== undefined) style.width = width;
  if (height !== undefined) style.height = height;
  return <span className={cx(s.skel, s[variant], className)} style={style} aria-hidden="true" />;
}

/** Product-card shaped placeholder (same box as ProductCard). */
export function ProductCardSkeleton() {
  return (
    <div className={s.card} aria-hidden="true">
      <Skeleton variant="media" />
      <div className={s.cardBody}>
        <Skeleton width="40%" />
        <Skeleton />
        <Skeleton width="70%" />
        <Skeleton variant="btn" />
      </div>
    </div>
  );
}
