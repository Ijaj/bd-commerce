'use client';
import { localizeDigits } from '@bdc/i18n';
import { useEffect } from 'react';
import { IconButton } from '~/components/ui/Button';
import { Icon } from '~/components/ui/Icon';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { useSession } from './session';
import { ensureWishlistIds, useWishlistIds } from './wishlist-store';

/** Header account button: "Login" until the session is known, then the customer's first name in its label. */
export function HeaderAccount({ lang, className }: { lang: Lang; className?: string }) {
  const d = dict(lang).shell;
  const { me } = useSession();
  const first = me?.name.trim().split(/\s+/)[0];
  return (
    <IconButton
      className={className}
      href={href(lang, me ? '/account' : '/login')}
      label={me ? `${d.account}: ${first || me.name}` : d.login}
    >
      <Icon name="user" size={22} />
    </IconButton>
  );
}

/** Header wishlist button with a count badge (logged-in customers only). */
export function HeaderWishlist({ lang }: { lang: Lang }) {
  const d = dict(lang).shell;
  const { me } = useSession();
  const ids = useWishlistIds();
  const userId = me?.id;
  useEffect(() => {
    if (userId) void ensureWishlistIds();
  }, [userId]);
  return (
    <IconButton
      href={href(lang, '/wishlist')}
      label={d.wishlist}
      badge={ids.size > 0 ? localizeDigits(ids.size, lang) : undefined}
    >
      <Icon name="heart" size={22} />
    </IconButton>
  );
}
