'use client';
import { useState } from 'react';
import { dict, fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import { removeLine, setQtyResult } from './store';

/**
 * Quantity edits for cart lines (page and drawer share it): which line is busy, the generic error and the
 * FLASH_LIMIT message of the line the API refused (it keeps the old quantity).
 */
export function useCartEdit(lang: Lang) {
  const d = dict(lang).cart;
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flashMsg, setFlashMsg] = useState<{ variantId: string; text: string } | null>(null);

  async function update(variantId: string, qty: number) {
    setBusy(variantId);
    setError(null);
    setFlashMsg(null);
    if (qty <= 0) {
      const next = await removeLine(variantId);
      setBusy(null);
      if (!next) setError(d.updateError);
      return;
    }
    const r = await setQtyResult(variantId, qty);
    setBusy(null);
    if (r.ok) return;
    if (r.code === 'FLASH_LIMIT') {
      const left = typeof r.body?.remaining === 'number' ? r.body.remaining : 0;
      const p = dict(lang).promos.cart;
      setFlashMsg({
        variantId,
        text: left > 0 ? fmt(p.flashLimit, { n: localizeDigits(left, lang) }) : p.flashLimitNone,
      });
      return;
    }
    setError(d.updateError);
  }

  return { busy, error, flashMsg, update };
}
