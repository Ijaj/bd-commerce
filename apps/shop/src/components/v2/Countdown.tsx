'use client';
/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';

const pad = (n: number) => String(n).padStart(2, '0');

export function Countdown({
  endsAt,
  lang,
  size = 'sm',
  live = false,
  onEnd,
}: {
  endsAt: string;
  lang: Lang;
  size?: 'sm' | 'lg';
  live?: boolean;
  onEnd?: () => void;
}) {
  const end = new Date(endsAt).getTime();
  const [left, setLeft] = useState<number | null>(null);
  const ended = useRef(false);
  useEffect(() => {
    const tick = () => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms);
      if (ms === 0 && !ended.current) {
        ended.current = true;
        onEnd?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [end, onEnd]);
  const s = Math.floor((left ?? 0) / 1000);
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) =>
    localizeDigits(pad(n), lang),
  );
  return (
    <span className={`bdc-cd ${size === 'sm' ? 'bdc-cd--mini' : ''}`} suppressHydrationWarning>
      {live ? (
        <span className="bdc-live">
          <span className="bdc-live__dot" />
        </span>
      ) : null}
      {parts.join(':')}
    </span>
  );
}
