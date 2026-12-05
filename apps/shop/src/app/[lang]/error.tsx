'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Icon } from '~/components/Icon';
import s from '~/features/pages/states.module.css';
import { dict } from '~/i18n';
import { href, langFromPathname } from '~/i18n/routing';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const lang = langFromPathname(usePathname());
  const d = dict(lang);
  const v = d.v2.listing;
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="bdc-wrap">
      <section className={s.card} role="alert">
        <span className={s.art}>
          <Icon name="warning" size={44} />
        </span>
        <h1 className={s.title}>{v.errorTitle}</h1>
        <p className={s.body}>{v.errorBody}</p>
        <div className={s.actions}>
          <button className="bdc-btn bdc-btn--primary" type="button" onClick={reset}>
            {d.common.retry}
          </button>
          <Link className="bdc-btn" href={href(lang, '/')}>
            {d.common.backHome}
          </Link>
        </div>
      </section>
    </div>
  );
}
