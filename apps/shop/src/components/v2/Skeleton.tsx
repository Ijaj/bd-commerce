import s from './Skeleton.module.css';

type Len = number | string;
const px = (v: Len | undefined) => (typeof v === 'number' ? `${v}px` : v);

/** Shimmering block. Decorative (aria-hidden). */
export function Skeleton({
  w,
  h,
  r,
  className,
}: {
  w?: Len;
  h?: Len;
  r?: Len;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={['bdc-skel', s.block, className].filter(Boolean).join(' ')}
      style={{ width: px(w), height: px(h ?? 12), borderRadius: px(r) }}
    />
  );
}

/** Same footprint as ProductCard (1:1 media, 2 title lines, price) so loading causes no layout shift. */
export function CardSkeleton({ variant = 'grid' }: { variant?: 'grid' | 'compact' }) {
  if (variant === 'compact') {
    return (
      <div aria-hidden="true" className={s.mini} data-variant="compact">
        <span className={`bdc-skel ${s.miniMedia}`} />
        <Skeleton w="80%" h={12} />
        <Skeleton w="45%" h={12} />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={s.card} data-variant="grid">
      <span className={`bdc-skel bdc-skel--media ${s.media}`} />
      <div className={s.body}>
        <Skeleton w="90%" h={13} />
        <Skeleton w="60%" h={13} />
        <Skeleton w="45%" h={18} className={s.price} />
      </div>
    </div>
  );
}

export function GridSkeleton({
  count = 8,
  variant = 'grid',
  sidebar = false,
}: {
  count?: number;
  variant?: 'grid' | 'compact';
  /** Fewer columns on desktop, matching ProductGrid `compact` (pages with a filter sidebar). */
  sidebar?: boolean;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={`${s.grid} ${sidebar ? s.sidebar : ''}`}
    >
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <CardSkeleton key={i} variant={variant} />
      ))}
    </div>
  );
}
