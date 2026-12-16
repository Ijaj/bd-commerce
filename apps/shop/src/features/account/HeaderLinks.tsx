'use client';
import { localizeDigits } from '@bdc/i18n';
import Link from 'next/link';
import { useEffect } from 'react';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { useSession } from './session';
import { ensureWishlistIds, useWishlistIds } from './wishlist-store';

/** Header "Login" icon button; shows the customer's first name once the session is known (label from 1100 px). */
export function HeaderAccount({ lang, className }: { lang: Lang; className?: string }) {
  const d = dict(lang).shell;
  const { me } = useSession();
  const first = me?.name.trim().split(/\s+/)[0];
  return (
    <Link
      className={`bdc-ibtn ${className ?? ''}`}
      href={href(lang, me ? '/account' : '/login')}
      aria-label={me ? `${d.account}: ${me.name}` : d.login}
    >
      <Icon name="user" size={22} />
      <span className="bdc-ibtn__label">{first || d.login}</span>
    </Link>
  );
}

/** Header wishlist icon button with a count badge (logged-in customers only). */
export function HeaderWishlist({ lang, className }: { lang: Lang; className?: string }) {
  const d = dict(lang).shell;
  const { me } = useSession();
  const ids = useWishlistIds();
  const userId = me?.id;
  useEffect(() => {
    if (userId) void ensureWishlistIds();
  }, [userId]);
  return (
    <Link
      className={`bdc-ibtn ${className ?? ''}`}
      href={href(lang, '/wishlist')}
      aria-label={d.wishlist}
    >
      <Icon name="heart" size={22} />
      {ids.size > 0 ? (
        <span className="bdc-ibtn__badge">
          <span className="bdc-sr">{d.wishlist}: </span>
          {localizeDigits(ids.size, lang)}
        </span>
      ) : null}
      <span className="bdc-ibtn__label">{d.wishlist}</span>
    </Link>
  );
}
