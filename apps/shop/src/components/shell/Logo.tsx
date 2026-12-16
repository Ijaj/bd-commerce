import Link from 'next/link';
import type { Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import s from './Logo.module.css';

/** v2 wordmark: bolt mark on a primary tile + "ShopName." with a sale-coloured dot. `deep` = on the dark footer/hero. */
export function Logo({
  lang,
  deep = false,
  className,
}: {
  lang: Lang;
  deep?: boolean;
  className?: string;
}) {
  return (
    <Link
      className={`${s.logo} ${deep ? s.deep : ''} ${className ?? ''}`}
      href={href(lang, '/')}
      aria-label="ShopName"
    >
      <span className={s.mark}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z" />
        </svg>
      </span>
      <span>
        ShopName<span className={s.dot}>.</span>
      </span>
    </Link>
  );
}
