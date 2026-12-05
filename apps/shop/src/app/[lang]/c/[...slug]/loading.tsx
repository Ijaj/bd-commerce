import { GridSkeleton } from '~/components/v2/Skeleton';

export default function Loading() {
  return (
    <div className="bdc-wrap" style={{ display: 'grid', gap: 16, paddingBottom: 40 }}>
      <div className="bdc-skel" style={{ height: 120, borderRadius: 24 }} />
      <GridSkeleton count={8} sidebar />
    </div>
  );
}
