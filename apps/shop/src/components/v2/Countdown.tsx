'use client';
import { useEffect, useRef, useState } from 'react';
import { dict, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import s from './Countdown.module.css';

// One interval for every countdown on the page (a flash row can hold dozens of cards).
const subs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(cb: () => void) {
  subs.add(cb);
  timer ??= setInterval(() => {
    for (const f of subs) f();
  }, 1000);
  return () => {
    subs.delete(cb);
    if (subs.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Split remaining ms into days / hours / minutes / seconds. */
export function splitRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

/**
 * Ticking countdown (shop-v2 board "Countdown"). `size="sm"`: mini pill row (announcement bar, cards);
 * `size="lg"`: digit boxes with unit labels (flash block, product page). `live` adds the pulsing LIVE dot.
 * `tone="light"` is for light surfaces (default is for the deep/dark surfaces the boards use).
 * Shows days when >= 1 day is left. BN digits on `/bn`. Calls `onEnd` once when it reaches zero.
 * The server render and first client render show zeros (no hydration mismatch); a polite live region
 * announces the end only.
 */
export function Countdown({
  endsAt,
  lang,
  size = 'sm',
  live = false,
  onEnd,
  tone = 'deep',
}: {
  endsAt: string;
  lang: Lang;
  size?: 'sm' | 'lg';
  live?: boolean;
  onEnd?: () => void;
  tone?: 'deep' | 'light';
}) {
  const t = dict(lang).v2.card;
  const end = Date.parse(endsAt);
  const [now, setNow] = useState<number | null>(null);
  const endCb = useRef(onEnd);
  endCb.current = onEnd;
  const fired = useRef(false);

  useEffect(() => {
    setNow(Date.now());
    return subscribe(() => setNow(Date.now()));
  }, []);

  const left = now === null ? 0 : Math.max(0, end - now);
  const ended = now !== null && left <= 0;
  useEffect(() => {
    if (ended && !fired.current) {
      fired.current = true;
      endCb.current?.();
    }
  }, [ended]);

  // Digit boxes remount on change so the tick animation replays (armed after mount: no tick on load).
  const armed = now !== null;
  const { d, h, m, s: sec } = splitRemaining(left);
  const num = (n: number) => localizeDigits(pad(n), lang);

  const cls = [
    'bdc-cd',
    size === 'sm' ? 'bdc-cd--mini' : '',
    tone === 'light' ? `bdc-cd--light ${size === 'sm' ? s.lightMini : ''}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const digit = (str: string, key: string) =>
    str.split('').map((ch, i) => (
      <span
        // biome-ignore lint/suspicious/noArrayIndexKey: position + value key replays the tick animation
        key={`${key}${i}${ch}`}
        className={`bdc-cd__d ${armed ? 'is-tick-a' : ''}`}
      >
        {ch}
      </span>
    ));

  const units: { k: string; v: string; lbl: string }[] = [];
  if (d > 0) units.push({ k: 'd', v: localizeDigits(String(d), lang), lbl: t.days });
  units.push({ k: 'h', v: num(h), lbl: t.hours });
  units.push({ k: 'm', v: num(m), lbl: t.minutes });
  units.push({ k: 's', v: num(sec), lbl: t.seconds });

  return (
    <span className={s.wrap} suppressHydrationWarning>
      {live ? (
        <span className="bdc-live">
          <span className="bdc-live__dot" />
          {t.live}
        </span>
      ) : null}
      <span className={cls} role="timer" aria-label={t.endsIn}>
        {size === 'sm' ? (
          <>
            {d > 0 ? (
              <>
                <span className={`bdc-cd__d ${s.days}`}>
                  {localizeDigits(String(d), lang)}
                  {t.dayShort}
                </span>
                <span className="bdc-cd__sep">·</span>
              </>
            ) : null}
            <span className="bdc-cd__d bdc-num">{num(h)}</span>
            <span className="bdc-cd__sep">:</span>
            <span className="bdc-cd__d bdc-num">{num(m)}</span>
            <span className="bdc-cd__sep">:</span>
            <span className={`bdc-cd__d bdc-num ${armed ? 'is-tick-a' : ''}`} key={`s${sec}`}>
              {num(sec)}
            </span>
          </>
        ) : (
          units.map((u, i) => (
            <span key={u.k} className={s.group}>
              {i > 0 ? <span className="bdc-cd__sep">:</span> : null}
              <span className="bdc-cd__unit">
                <span className="bdc-cd__num">{digit(u.v, u.k)}</span>
                <span className="bdc-cd__lbl">{u.lbl}</span>
              </span>
            </span>
          ))
        )}
      </span>
      <span className="bdc-sr" aria-live="polite">
        {ended ? t.ended : ''}
      </span>
    </span>
  );
}
