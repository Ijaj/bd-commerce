'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import s from './Countdown.module.css';
import { cx } from './cx';
import { kit } from './strings';

export type Remaining = { d: number; h: number; m: number; s: number; done: boolean };

/** Split a millisecond span into days/hours/minutes/seconds (clamped at zero). */
export function splitRemaining(ms: number): Remaining {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
    done: total <= 0,
  };
}

/** Zero-padded to 2 digits, in the page language: pad(5,'en') = "05", pad(5,'bn') = "০৫". */
export function pad(n: number, lang: Lang): string {
  return localizeDigits(String(n).padStart(2, '0'), lang);
}

/** One digit cell; slides in again (alternating keyframes restart the animation) whenever the character changes. */
function Digit({ ch }: { ch: string }) {
  const prev = useRef(ch);
  const [tick, setTick] = useState<'a' | 'b' | null>(null);
  useEffect(() => {
    if (prev.current !== ch) {
      prev.current = ch;
      setTick((t) => (t === 'a' ? 'b' : 'a'));
    }
  }, [ch]);
  return <span className={cx(s.d, tick === 'a' && s.tickA, tick === 'b' && s.tickB)}>{ch}</span>;
}

/**
 * Ticking countdown to `endsAt` (ISO string or epoch ms), one 1s interval per instance.
 * `variant`: "deep" (on dark panels, default), "light" (on the page background), "mini" (inline, no unit labels).
 * Days are shown only while at least one day is left. `onEnd` fires once at zero; the clock then stays at 00.
 */
export function Countdown({
  endsAt,
  lang = 'en',
  variant = 'deep',
  onEnd,
  className,
}: {
  endsAt: string | number;
  lang?: Lang;
  variant?: 'deep' | 'light' | 'mini';
  onEnd?: () => void;
  className?: string;
}) {
  const t = kit(lang);
  const target = typeof endsAt === 'number' ? endsAt : Date.parse(endsAt);
  // null until mounted: the server HTML cannot know the client clock
  const [now, setNow] = useState<number | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const r = splitRemaining(now === null ? 0 : target - now);
  useEffect(() => {
    if (now !== null && r.done && !fired.current) {
      fired.current = true;
      onEnd?.();
    }
  }, [now, r.done, onEnd]);

  const units: Array<{ key: string; v: number; label: string }> = [];
  if (r.d > 0) units.push({ key: 'd', v: r.d, label: t.days });
  units.push(
    { key: 'h', v: r.h, label: t.hours },
    { key: 'm', v: r.m, label: t.minutes },
    { key: 's', v: r.s, label: t.seconds },
  );
  const mini = variant === 'mini';
  const spoken = `${units.map((u) => `${localizeDigits(String(u.v), lang)} ${u.label}`).join(' ')}`;

  return (
    <span
      className={cx(s.cd, variant === 'light' && s.light, mini && s.mini, className)}
      role="timer"
      aria-label={spoken}
    >
      {units.map((u, i) => (
        <span key={u.key} className={s.part} aria-hidden="true">
          {i > 0 ? <span className={s.sep}>:</span> : null}
          <span className={s.unit}>
            <span className={s.num}>
              {pad(u.v, lang)
                .split('')
                .map((ch, j) => (
                  // position-keyed on purpose: each cell animates in place
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed digit slots
                  <Digit key={j} ch={ch} />
                ))}
            </span>
            {mini ? null : <span className={s.lbl}>{u.label}</span>}
          </span>
        </span>
      ))}
    </span>
  );
}
