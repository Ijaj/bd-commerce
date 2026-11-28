import type { Lang } from '~/i18n';

const en = {
  headline: 'Shop genuine. Pay on delivery.',
  perks: [
    'Track every order in one place',
    'Coupons saved to your wallet',
    'Save products to your wishlist',
  ],
  tabsLabel: 'Log in or sign up',
  digit: 'Digit {n}',
  back: 'Back',
};

// BN-REVIEW: native Bangla check needed.
const bn: typeof en = {
  headline: 'আসল পণ্য কিনুন। ডেলিভারিতে দাম দিন।',
  perks: ['সব অর্ডার এক জায়গায় ট্র্যাক করুন', 'কুপন জমা থাকে আপনার ওয়ালেটে', 'পছন্দের পণ্য উইশলিস্টে রাখুন'],
  tabsLabel: 'লগইন বা সাইন আপ',
  digit: 'ঘর {n}',
  back: 'ফিরে যান',
};

export type AuthText = typeof en;
export function authText(lang: Lang): AuthText {
  return lang === 'bn' ? bn : en;
}
