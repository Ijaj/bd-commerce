'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '~/components/ui/Icon';
import { dict, type Lang, t } from '~/i18n';
import type { SiteStatus } from '~/lib/types';
import s from './AnnouncementBar.module.css';

const KEY = 'bdc_ann_closed';

/** Dismissible announcement strip. The dismissal lasts for the browser session and applies to this exact text. */
export function AnnouncementBar({ lang, site }: { lang: Lang; site: SiteStatus | null }) {
  const a = site?.announcement;
  const text = a ? t(lang, a.text) : '';
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    try {
      setClosed(sessionStorage.getItem(KEY) === text);
    } catch {
      // storage blocked: the bar just shows every time
    }
  }, [text]);
  if (!a || !text || closed) return null;
  const internal = a.link?.startsWith('/');
  const dismiss = () => {
    setClosed(true);
    try {
      sessionStorage.setItem(KEY, text);
    } catch {
      // ignore
    }
  };
  return (
    <div className={s.bar} role="region" aria-label={dict(lang).shell.announcement}>
      <div className={s.in}>
        {a.link ? (
          internal ? (
            <Link href={a.link}>{text}</Link>
          ) : (
            <a href={a.link} rel="noopener noreferrer">
              {text}
            </a>
          )
        ) : (
          <span>{text}</span>
        )}
      </div>
      <button
        type="button"
        className={s.close}
        aria-label={dict(lang).shell.dismissAnnouncement}
        onClick={dismiss}
      >
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
