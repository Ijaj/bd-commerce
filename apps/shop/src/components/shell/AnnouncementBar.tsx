'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '~/components/Icon';
import { Countdown } from '~/components/v2/Countdown';
import { dict, type Lang, t } from '~/i18n';
import { href } from '~/i18n/routing';
import type { SiteStatus } from '~/lib/types';
import s from './AnnouncementBar.module.css';

/** Small stable hash for the dismissal key (the text changes -> the bar comes back). */
export function annKey(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `bdc_ann_${(h >>> 0).toString(36)}`;
}

/**
 * Dismissible announcement bar. Shows a mini countdown when the setting has an end time, hides itself
 * when that time passes, and remembers the dismissal in localStorage per announcement text.
 */
export function AnnouncementBar({ lang, site }: { lang: Lang; site: SiteStatus | null }) {
  const a = site?.announcement;
  const text = a ? t(lang, a.text) : '';
  const endsAt = a?.endsAt ?? null;
  const key = annKey(`${a?.text.en ?? ''}|${a?.text.bn ?? ''}`);
  const [gone, setGone] = useState(false);
  const onEnd = useCallback(() => setGone(true), []);

  useEffect(() => {
    if (!a) return;
    try {
      if (localStorage.getItem(key)) setGone(true);
    } catch {
      // storage blocked: keep showing
    }
    if (endsAt && new Date(endsAt).getTime() <= Date.now()) setGone(true);
  }, [a, key, endsAt]);

  if (!a || !text || gone) return null;
  const d = dict(lang).v2.shell;
  const close = () => {
    setGone(true);
    try {
      localStorage.setItem(key, '1');
    } catch {
      // ignore
    }
  };
  const internal = a.link?.startsWith('/');
  const label = a.link ? (
    internal ? (
      <Link href={href(lang, a.link)}>{text}</Link>
    ) : (
      <a href={a.link} rel="noopener noreferrer">
        {text}
      </a>
    )
  ) : (
    <span>{text}</span>
  );
  return (
    <section className={s.ann} aria-label={d.annRegion}>
      <div className={s.in}>
        <span className={s.text}>{label}</span>
        {endsAt ? (
          <span className={`${s.cd} bdc-tab-up`}>
            <Countdown endsAt={endsAt} lang={lang} size="sm" onEnd={onEnd} />
          </span>
        ) : null}
      </div>
      <button type="button" className={s.close} onClick={close} aria-label={d.annClose}>
        <Icon name="close" size={16} />
      </button>
    </section>
  );
}
