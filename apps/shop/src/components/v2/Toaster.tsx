'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import s from './Toaster.module.css';
import { TOAST_EVENT, type ToastInput } from './toast';

type Item = ToastInput & { id: number };
const MAX = 3;
const ICON: Record<NonNullable<ToastInput['tone']>, IconName> = {
  ok: 'check',
  info: 'tag',
  warn: 'warning',
  err: 'warning',
};

/**
 * Toast stack: bottom-center above the bottom nav on phones, bottom-right on desktop; max 3, newest last.
 * Listens to the `bdc:toast` window event (see `toast()`); mounted once in the layout.
 */
export function Toaster({ lang }: { lang: Lang }) {
  const t = dict(lang).v2.card;
  const [items, setItems] = useState<Item[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const seq = useRef(0);

  const remove = useCallback((id: number) => {
    const tm = timers.current.get(id);
    if (tm) clearTimeout(tm);
    timers.current.delete(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
  }, []);

  useEffect(() => {
    const live = timers.current;
    const on = (e: Event) => {
      const d = (e as CustomEvent<ToastInput>).detail;
      if (!d?.message) return;
      const id = ++seq.current;
      setItems((xs) => {
        const next = [...xs, { ...d, id }];
        for (const old of next.slice(0, -MAX)) {
          const tm = live.get(old.id);
          if (tm) clearTimeout(tm);
          live.delete(old.id);
        }
        return next.slice(-MAX);
      });
      live.set(
        id,
        setTimeout(() => remove(id), d.ms ?? 3500),
      );
    };
    window.addEventListener(TOAST_EVENT, on);
    return () => {
      window.removeEventListener(TOAST_EVENT, on);
      for (const tm of live.values()) clearTimeout(tm);
      live.clear();
    };
  }, [remove]);

  return (
    <div className={s.stack} role="region" aria-label={t.toasts} aria-live="polite">
      {items.map((x) => {
        const tone = x.tone ?? 'ok';
        return (
          <div
            key={x.id}
            className={`${s.toast} ${tone === 'info' ? s.info : ''} ${tone === 'err' || tone === 'warn' ? s.err : ''}`}
            data-tone={tone}
          >
            <span className={s.icon}>
              <Icon name={ICON[tone]} size={15} />
            </span>
            <span className={s.msg}>{x.message}</span>
            {x.action ? (
              <Link className={s.act} href={x.action.href} onClick={() => remove(x.id)}>
                {x.action.label}
              </Link>
            ) : null}
            <button
              type="button"
              className={s.close}
              aria-label={t.dismiss}
              onClick={() => remove(x.id)}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
