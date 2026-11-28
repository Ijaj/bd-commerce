'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '~/components/ui';
import { ErrorView } from '~/features/pages/StateViews';
import { dict } from '~/i18n';
import { langFromPathname } from '~/i18n/routing';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const lang = langFromPathname(usePathname());
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <ErrorView
      lang={lang}
      action={
        <Button variant="primary" onClick={reset}>
          {dict(lang).common.retry}
        </Button>
      }
    />
  );
}
