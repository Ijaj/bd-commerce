import type { ReactNode } from 'react';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import s from './States.module.css';
import { Button } from './ui/Button';
import { EmptyPanel } from './ui/Nav';
import { ProductCardSkeleton, Skeleton } from './ui/Skeleton';

type Props = { title?: string; body?: ReactNode; action?: ReactNode };

/** Nothing to show (empty list/cart/wishlist). Pass an `action` (e.g. a continue-shopping link). */
export function EmptyState({ lang, title, body, action }: Props & { lang: Lang }) {
  return <EmptyPanel title={title ?? dict(lang).states.emptyTitle} body={body} action={action} />;
}

/** Recoverable failure. */
export function ErrorState({ lang, title, body, action }: Props & { lang: Lang }) {
  const d = dict(lang).states;
  return (
    <EmptyPanel
      icon="alert"
      role="alert"
      title={title ?? d.errorTitle}
      body={body ?? d.errorBody}
      action={action}
    />
  );
}

export function NotFoundState({ lang }: { lang: Lang }) {
  const d = dict(lang);
  return (
    <EmptyPanel
      icon="search"
      title={d.states.notFoundTitle}
      body={d.states.notFoundBody}
      action={
        <Button variant="primary" href={href(lang, '/')}>
          {d.common.backHome}
        </Button>
      }
    />
  );
}

/** Loading placeholder: `count` product-card skeletons in the shop grid (for loading.tsx / Suspense fallbacks). */
export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={s.grid} aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Loading placeholder for a text page: a title bar and a few lines. */
export function PageSkeleton() {
  return (
    <div className={s.page} aria-busy="true">
      <Skeleton variant="block" width="40%" height={32} />
      <Skeleton />
      <Skeleton width="90%" />
      <Skeleton width="75%" />
    </div>
  );
}

/** Placeholder body for routes other agents still have to build. */
export function ComingSoon({ lang, title }: { lang: Lang; title: string }) {
  const d = dict(lang).states;
  return (
    <div className="wrap page">
      <h1 className="page-title">{title}</h1>
      <EmptyPanel title={d.comingTitle} body={d.comingBody} />
    </div>
  );
}
