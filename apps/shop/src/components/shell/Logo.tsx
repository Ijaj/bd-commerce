import Link from 'next/link';
import { cx } from '~/components/ui/cx';
import { Icon } from '~/components/ui/Icon';
import type { Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import s from './Logo.module.css';

/** Wordmark with the bolt mark. `deep` = light text for the dark footer / drawer-on-deep backgrounds. */
export function Logo({
  lang,
  deep,
  className,
}: {
  lang: Lang;
  deep?: boolean;
  className?: string;
}) {
  return (
    <Link
      className={cx(s.logo, deep && s.deep, className)}
      href={href(lang, '/')}
      aria-label="ShopName"
    >
      <span className={s.mark}>
        <Icon name="bolt" />
      </span>
      <span>
        ShopName<span className={s.dot}>.</span>
      </span>
    </Link>
  );
}
