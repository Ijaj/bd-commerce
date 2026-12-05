import { z } from 'zod';

/**
 * Every store setting and feature flag (doc 12 §15, C19). Only admin overrides are stored;
 * a missing row means the default. Later steps add their keys here.
 * `public` settings are readable without auth via GET /v1/public/site.
 */
const localizedText = z.object({ en: z.string().max(500), bn: z.string().max(500) });

/** Empty string or an http(s) URL (shop hides empty links). */
const optionalUrl = z
  .string()
  .max(300)
  .refine((v) => v === '' || /^https?:\/\//.test(v), 'must be an http(s) URL or empty')
  .default('');

const flag = (description: string) =>
  ({
    group: 'Feature flags',
    description,
    schema: z.boolean(),
    default: false,
    public: true,
  }) as const;

export const SETTINGS = {
  maintenance_mode: {
    group: 'Site',
    description:
      'Maintenance mode: shop shows the message and customer API calls get 503. Admin keeps working.',
    schema: z.object({ enabled: z.boolean(), message: localizedText }),
    default: {
      enabled: false,
      message: {
        en: "We're doing some maintenance. Please check back soon.",
        bn: 'রক্ষণাবেক্ষণের কাজ চলছে। একটু পরে আবার আসুন।',
      },
    },
    public: true,
  },
  announcement_bar: {
    group: 'Site',
    description: 'Bar at the top of every shop page, optionally limited to a time window.',
    schema: z
      .object({
        enabled: z.boolean(),
        text: localizedText,
        link: z.string().max(500).nullable(),
        startsAt: z.iso.datetime().nullable(),
        endsAt: z.iso.datetime().nullable(),
      })
      .refine(
        (v) => !v.startsAt || !v.endsAt || v.startsAt < v.endsAt,
        'startsAt must be before endsAt',
      ),
    default: { enabled: false, text: { en: '', bn: '' }, link: null, startsAt: null, endsAt: null },
    public: true,
  },
  staff_session_timeout_min: {
    group: 'Staff',
    description:
      'Sign staff out after this many idle minutes (C16). Per-staff override on the staff record.',
    schema: z
      .number()
      .int()
      .min(5)
      .max(24 * 60),
    default: 8 * 60,
    public: false,
  },
  shop_contact: {
    group: 'Site',
    description:
      'Hotline, email, WhatsApp, address and social links shown in the shop utility bar, footer and help blocks. Empty = hidden (C102).',
    schema: z.object({
      hotline: z.string().max(30),
      email: z.string().max(200),
      // Digits with country code, e.g. 8801700000000 (wa.me link). Fields below default so older stored values still parse.
      whatsapp: z.string().max(20).default(''),
      address: localizedText.default({ en: '', bn: '' }),
      social: z
        .object({
          facebook: optionalUrl,
          instagram: optionalUrl,
          youtube: optionalUrl,
          tiktok: optionalUrl,
        })
        .default({ facebook: '', instagram: '', youtube: '', tiktok: '' }),
    }),
    default: {
      hotline: '',
      email: '',
      whatsapp: '',
      address: { en: '', bn: '' },
      social: { facebook: '', instagram: '', youtube: '', tiktok: '' },
    },
    public: true,
  },
  home_feed: {
    group: 'Home',
    description:
      'Weighted random home feed (Q16, Q17, Q83). Boosts multiply the chance of appearing early; out-of-stock items get the penalty. Special row (flash sale / recently viewed / event) every N products (Q18).',
    schema: z.object({
      newBoost: z.number().min(0).max(10),
      newDays: z.number().int().min(1).max(90),
      discountBoost: z.number().min(0).max(10),
      ratingBoost: z.number().min(0).max(10),
      pinnedBoost: z.number().min(0).max(10),
      outOfStockPenalty: z.number().min(0).max(1),
      specialRowEvery: z.number().int().min(4).max(100),
    }),
    default: {
      newBoost: 2,
      newDays: 14,
      discountBoost: 1.5,
      ratingBoost: 1.5,
      pinnedBoost: 3,
      outOfStockPenalty: 0.1,
      specialRowEvery: 12,
    },
    public: false,
  },
  customer_session_days: {
    group: 'Customers',
    description: 'Customers stay signed in this many days since last activity.',
    schema: z.number().int().min(1).max(365),
    default: 60,
    public: false,
  },
  checkout: {
    group: 'Checkout',
    description:
      'Guest COD orders at or above guestOtpAboveP (paisa) need SMS OTP (Q81); max quantity per line.',
    schema: z.object({
      guestOtpAboveP: z.number().int().min(0),
      maxQtyPerLine: z.number().int().min(1).max(999),
    }),
    default: { guestOtpAboveP: 500000, maxQtyPerLine: 10 },
    public: true,
  },
  guest_orders: {
    group: 'Checkout',
    description:
      'Abuse limits (C44). Guests: open orders per phone and daily order value per phone (paisa). Everyone: placed orders per IP per hour.',
    schema: z.object({
      maxOpenPerPhone: z.number().int().min(1).max(100),
      dailyCapP: z.number().int().min(0),
      perIpPerHour: z.number().int().min(1).max(1000),
    }),
    default: { maxOpenPerPhone: 3, dailyCapP: 2_000_000, perIpPerHour: 5 },
    public: false,
  },
  store_info: {
    group: 'Orders',
    description:
      'Store details printed on invoices and labels. VAT is included in prices (Q95): vatRateBp is basis points (1500 = 15%), bin is the Business Identification Number.',
    schema: z.object({
      name: z.string().max(120),
      address: z.string().max(300),
      phone: z.string().max(30),
      email: z.string().max(120),
      bin: z.string().max(40),
      vatRateBp: z.number().int().min(0).max(10000),
    }),
    default: { name: 'bd-commerce', address: '', phone: '', email: '', bin: '', vatRateBp: 1500 },
    public: false,
  },
  call_queue: {
    group: 'Orders',
    description:
      'Which orders enter the call-confirmation queue (C53, Q54). codAboveP: COD total at or above (paisa). Velocity: that many orders from the same phone / IP within the window flags the order. firstGuest: flag first-time guest orders.',
    schema: z.object({
      codAboveP: z.number().int().min(0),
      velocityCount: z.number().int().min(2).max(100),
      velocityWindowHours: z.number().int().min(1).max(168),
      firstGuest: z.boolean(),
    }),
    default: { codAboveP: 500000, velocityCount: 3, velocityWindowHours: 24, firstGuest: true },
    public: false,
  },
  returns: {
    group: 'Orders',
    description:
      'Default return window in days (Q59; products/categories may override) and refund amount (paisa) above which a second staff member with refunds.approve must approve.',
    schema: z.object({
      windowDays: z.number().int().min(0).max(365),
      refundApprovalAboveP: z.number().int().min(0),
    }),
    default: { windowDays: 7, refundApprovalAboveP: 300000 },
    public: false,
  },
  order_notifications: {
    group: 'Orders',
    description:
      'Customer SMS + email per order event (C86, A2). confirmed: order accepted for processing; handedOver: given to the courier (with courier and tracking link); refundPaid: a refund was paid out. "Order placed" is always sent.',
    schema: z.object({
      confirmed: z.boolean(),
      handedOver: z.boolean(),
      delivered: z.boolean(),
      cancelled: z.boolean(),
      refundPaid: z.boolean(),
      deliveryFailed: z.boolean(),
      edited: z.boolean(),
    }),
    default: {
      confirmed: true,
      handedOver: true,
      delivered: true,
      cancelled: true,
      refundPaid: true,
      deliveryFailed: true,
      edited: true,
    },
    public: false,
  },
  sr_default_commission_bp: {
    group: 'SR / B2B',
    description: 'SR commission in basis points of money collected (Q120), unless set per SR.',
    schema: z.number().int().min(0).max(10000),
    default: 100,
    public: false,
  },
  affiliates: {
    group: 'Marketing',
    description:
      'Affiliate program (C69, C70, C81–C84). enabled: customers can join and links/codes are tracked. defaultCommissionBp: commission in basis points of kept item totals after discounts (500 = 5%), unless set per affiliate. minPayoutP: approved balance (paisa) needed for a payout; smaller balances carry over. clickWindowDays: how long a link click attributes orders (last click wins).',
    schema: z.object({
      enabled: z.boolean(),
      defaultCommissionBp: z.number().int().min(0).max(10000),
      minPayoutP: z.number().int().min(0),
      clickWindowDays: z.number().int().min(1).max(90),
    }),
    default: { enabled: true, defaultCommissionBp: 500, minPayoutP: 50000, clickWindowDays: 30 },
    public: false,
  },
  online_payments_enabled: flag('Online payments at checkout (off for the COD-only launch)'),
  advance_payments_enabled: flag('Advance payment on COD orders (Q106)'),
  preorders_enabled: flag('Pre-order products can be bought (Q109)'),
} as const satisfies Record<
  string,
  { group: string; description: string; schema: z.ZodType; default: unknown; public: boolean }
>;

export type SettingKey = keyof typeof SETTINGS;
export type SettingValue<K extends SettingKey> = z.infer<(typeof SETTINGS)[K]['schema']>;
export type SettingsMap = { [K in SettingKey]: SettingValue<K> };

export const SETTING_KEYS = Object.keys(SETTINGS) as SettingKey[];

export function isSettingKey(key: string): key is SettingKey {
  return Object.hasOwn(SETTINGS, key);
}
