'use client';
import { useEffect, useState } from 'react';
import { Icon } from '~/components/Icon';
import s from '~/features/product/product.module.css';

export type ShareLabels = {
  heading: string;
  native: string;
  copy: string;
  copied: string;
  whatsapp: string;
  facebook: string;
};

/** C1: share this product. Native share sheet when the browser has one, otherwise copy-link; WhatsApp + Facebook links. */
export function ShareRow({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: ShareLabels;
}) {
  // Detected after mount so server and first client render match.
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== 'undefined' && !!navigator.share), []);

  async function share() {
    try {
      await navigator.share({ title, url });
    } catch {
      // dismissed by the user
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the WhatsApp / Facebook links still work
    }
  }
  const text = encodeURIComponent(`${title} ${url}`);
  return (
    <div className={s.share} role="group" aria-label={labels.heading}>
      <span>{labels.heading}</span>
      {canShare ? (
        <button
          type="button"
          className={`${s.shareBtn} ${s.shareNative}`}
          aria-label={labels.native}
          onClick={share}
        >
          <Icon name="share" size={18} />
        </button>
      ) : (
        <button
          type="button"
          className={s.shareBtn}
          aria-label={copied ? labels.copied : labels.copy}
          onClick={copy}
        >
          <Icon name={copied ? 'check' : 'copy'} size={18} />
        </button>
      )}
      <a
        className={s.shareBtn}
        aria-label={labels.whatsapp}
        href={`https://wa.me/?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="whatsapp" size={18} />
      </a>
      <a
        className={s.shareBtn}
        aria-label={labels.facebook}
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="facebook" size={18} />
      </a>
      <span className={s.srOnly} aria-live="polite">
        {copied ? labels.copied : ''}
      </span>
    </div>
  );
}
