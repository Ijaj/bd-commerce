import type { DeliveryZoneSummary, ShopContact, SiteStatus } from './types';

/** `tel:` link for the hotline (keeps digits and a leading +). */
export function telHref(hotline: string): string {
  return `tel:${hotline.replace(/[^\d+]/g, '')}`;
}

export function hasWhatsapp(contact?: ShopContact | null): boolean {
  return !!contact?.whatsapp?.replace(/\D/g, '');
}

/** wa.me link with an optional prefilled message, or null when no WhatsApp number is set. */
export function whatsappHref(
  contact: ShopContact | null | undefined,
  text?: string,
): string | null {
  const n = contact?.whatsapp?.replace(/\D/g, '');
  if (!n) return null;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export type SocialKey = 'facebook' | 'instagram' | 'youtube' | 'tiktok';

/** Non-empty social links in a fixed order. */
export function socialLinks(contact?: ShopContact | null): { key: SocialKey; href: string }[] {
  const s = contact?.social ?? {};
  return (['facebook', 'instagram', 'youtube', 'tiktok'] as const)
    .map((key) => ({ key, href: (s[key] ?? '').trim() }))
    .filter((x) => /^https?:\/\//.test(x.href));
}

export type DeliverySummary = {
  minChargeP: number;
  maxChargeP: number;
  minDays: number;
  maxDays: number;
  /** Lowest free-delivery threshold among zones that have one (0 = some zone is always free). */
  freeAboveP: number | null;
  zones: DeliveryZoneSummary[];
};

/** Range over all delivery zones, or null when the API sent none (show static copy then). */
export function deliverySummary(site: SiteStatus | null | undefined): DeliverySummary | null {
  const zones = site?.delivery?.zones ?? [];
  if (zones.length === 0) return null;
  const free = zones.map((z) => z.freeAboveP).filter((v): v is number => v !== null);
  return {
    minChargeP: Math.min(...zones.map((z) => z.chargeP)),
    maxChargeP: Math.max(...zones.map((z) => z.chargeP)),
    minDays: Math.min(...zones.map((z) => z.etaMinDays)),
    maxDays: Math.max(...zones.map((z) => z.etaMaxDays)),
    freeAboveP: free.length ? Math.min(...free) : null,
    zones,
  };
}
