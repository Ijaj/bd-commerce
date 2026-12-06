'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '~/components/Icon';
import { toast } from '~/components/v2/toast';
import { ensureSession, useSession } from '~/features/account/session';
import { ensureWishlistIds, setWishlisted } from '~/features/account/wishlist-store';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { removeLine } from './store';
import type { CartLine } from './types';

/**
 * "Save for later": adds the product to the wishlist, then takes the line out of the cart.
 * The line is only removed when the wishlist write succeeded. Guests get a sign-in link that
 * returns to the cart (the cart itself is kept).
 */
export function SaveForLater({
  line,
  lang,
  className,
  disabled = false,
}: {
  line: CartLine;
  lang: Lang;
  className?: string;
  disabled?: boolean;
}) {
  const t = dict(lang).cart;
  const { ready, me } = useSession();
  const [busy, setBusy] = useState(false);

  if (ready && !me) {
    return (
      <Link
        className={className}
        href={`${href(lang, '/login')}?next=${encodeURIComponent(href(lang, '/cart'))}`}
      >
        <Icon name="heart" size={16} className="bdc-ic bdc-ic--sm" />
        <span>{t.signInToSave}</span>
        <span className="sr-only">: {line.titleEn}</span>
      </Link>
    );
  }

  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      const user = await ensureSession();
      if (!user) return;
      await ensureWishlistIds();
      const saved = await setWishlisted(line.productId, true);
      if (!saved) {
        toast({ tone: 'err', message: t.saveFailed });
        return;
      }
      const next = await removeLine(line.variantId);
      toast({ tone: next ? 'ok' : 'warn', message: next ? t.savedLater : t.saveFailed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} disabled={disabled || busy} onClick={save}>
      <Icon name="heart" size={16} className="bdc-ic bdc-ic--sm" />
      <span>{t.saveForLater}</span>
      <span className="sr-only">: {line.titleEn}</span>
    </button>
  );
}
