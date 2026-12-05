/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
type Len = number | string;
const px = (v: Len | undefined) => (typeof v === 'number' ? `${v}px` : v);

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
      className={['bdc-skel', className].filter(Boolean).join(' ')}
      style={{ display: 'block', width: px(w), height: px(h ?? 12), borderRadius: px(r) }}
    />
  );
}

export function CardSkeleton({ variant = 'grid' }: { variant?: 'grid' | 'compact' }) {
  return (
    <div aria-hidden="true" data-variant={variant}>
      <span className="bdc-skel bdc-skel--media" style={{ display: 'block' }} />
      <Skeleton w="80%" />
      <Skeleton w="40%" />
    </div>
  );
}

export function GridSkeleton({
  count = 8,
  variant = 'grid',
}: {
  count?: number;
  variant?: 'grid' | 'compact';
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 12,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <CardSkeleton key={i} variant={variant} />
      ))}
    </div>
  );
}
