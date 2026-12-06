/**
 * Public API shapes (see swarm BRIEF contract). Mirrored by hand until `pnpm api:gen` has the
 * storefront endpoints; swap to `components['schemas'][...]` then.
 */
export type ImageSet = {
  alt: string | null;
  width: number;
  height: number;
  url320: string;
  url640: string;
  url1200: string;
};

export type Badges = {
  isNew: boolean;
  isPreorder: boolean;
  isUpcoming: boolean;
  outOfStock: boolean;
};

export type ProductCard = {
  id: string;
  slug: string;
  titleEn: string;
  titleBn: string | null;
  image: ImageSet | null;
  /** Effective price in paisa (sale price while a sale window is active). */
  priceP: number;
  compareAtP: number | null;
  discountPct: number | null;
  /** Set while priceP is a live flash price: the countdown target. */
  flashEndsAt?: string | null;
  /** Share of the flash stock already sold (0-100) while flashEndsAt is set. */
  flashClaimedPct?: number | null;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  badges: Badges;
};

export type CategoryNode = {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string | null;
  level: number;
  chipColor: string | null;
  image: ImageSet | null;
  icon: ImageSet | null;
  children: CategoryNode[];
};

export type Crumb = { slug: string; nameEn: string; nameBn: string | null };

export type Me = {
  id: string;
  name: string;
  phone: string | null;
  phoneVerified: boolean;
  email: string | null;
  lang: 'en' | 'bn';
  createdAt: string;
};

export type Localized = { en: string; bn: string };

/** Shop contact (`shop_contact` setting). Fields beyond hotline/email arrive with B1 (C102); empty = hide. */
export type ShopContact = {
  hotline: string;
  email: string;
  /** Digits incl. country code, e.g. '8801700000000'. */
  whatsapp?: string;
  address?: Localized;
  social?: { facebook?: string; instagram?: string; youtube?: string; tiktok?: string };
};

/** One delivery zone as shown on product/cart pages (B2, C102). */
export type DeliveryZoneSummary = {
  id: string;
  nameEn: string;
  nameBn: string | null;
  chargeP: number;
  etaMinDays: number;
  etaMaxDays: number;
  /** null = never free, 0 = always free, else free when subtotal >= this. */
  freeAboveP: number | null;
  isDefault: boolean;
};

/** GET /v1/public/site. Optional fields: older API builds omit them (UI must fall back). */
export type SiteStatus = {
  maintenance: { enabled: boolean; message: Localized };
  announcement: { text: Localized; link: string | null; endsAt?: string | null } | null;
  flags: {
    online_payments_enabled: boolean;
    advance_payments_enabled: boolean;
    preorders_enabled: boolean;
  };
  contact?: ShopContact;
  /** False on test deployments where signup skips the SMS code (C100). Absent = required. */
  customerOtpRequired?: boolean;
  delivery?: { zones: DeliveryZoneSummary[] };
};

/** GET /v1/public/brands item (B3, C102). */
export type BrandCard = {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string | null;
  logo: ImageSet | null;
  productCount: number;
};
