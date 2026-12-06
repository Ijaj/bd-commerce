'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { formatPrice, localizeDigits } from '~/lib/format';
import u from './ui.module.css';

/** Dark "Refer & earn" card. Joined affiliates get their tracked link + numbers, others a join button. */
export function ReferralCard({
  lang,
  joinHref,
  link,
  stats,
}: {
  lang: Lang;
  joinHref: string;
  link: string | null;
  stats: { clicks: number; orders: number; paidP: number } | null;
}) {
  const t = dict(lang).v2.account.dash;
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the link stays visible to copy by hand
    }
  }
  return (
    <section className={u.referral} aria-labelledby="acc-ref">
      <div>
        <span className={u.referralBadge}>{t.referBadge}</span>
        <h2 id="acc-ref" className={u.referralH}>
          {t.referTitle}
        </h2>
        <p className={u.referralP}>{t.referBody}</p>
      </div>
      {link ? (
        <div className={u.referralLink}>
          <span dir="ltr">{link.replace(/^https?:\/\//, '')}</span>
          <button type="button" className="bdc-btn bdc-btn--light bdc-btn--sm" onClick={copy}>
            <Icon name="copy" size={16} />
            {copied ? t.referCopied : t.referCopy}
          </button>
        </div>
      ) : null}
      {stats ? (
        <div className={u.referralNums}>
          <div>
            <b>{localizeDigits(stats.clicks, lang)}</b>
            <span>{t.referClicks}</span>
          </div>
          <div>
            <b>{localizeDigits(stats.orders, lang)}</b>
            <span>{t.referOrders}</span>
          </div>
          <div>
            <b>{formatPrice(stats.paidP, lang)}</b>
            <span>{t.referEarned}</span>
          </div>
        </div>
      ) : null}
      <Link className="bdc-btn bdc-btn--light" href={joinHref} style={{ justifySelf: 'start' }}>
        {link ? t.referOpen : t.referJoin}
      </Link>
    </section>
  );
}
