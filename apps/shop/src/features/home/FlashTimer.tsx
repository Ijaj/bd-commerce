'use client';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { Countdown } from '~/components/v2/Countdown';
import type { Lang } from '~/i18n';

/** Countdown for the home flash block. When it reaches zero the page data is refreshed (sale ended or started). */
export function FlashTimer({
  endsAt,
  lang,
  live,
}: {
  endsAt: string;
  lang: Lang;
  live: boolean;
}) {
  const router = useRouter();
  const onEnd = useCallback(() => router.refresh(), [router]);
  return <Countdown endsAt={endsAt} lang={lang} size="lg" live={live} onEnd={onEnd} />;
}
