import type { Lang } from '~/i18n';

/** Strings of the kit itself (labels for icon buttons, units). Pages pass their own copy for everything else. */
const en = {
  close: 'Close',
  prev: 'Previous',
  next: 'Next',
  page: 'Page',
  pagination: 'Pagination',
  increase: 'Increase quantity',
  decrease: 'Decrease quantity',
  quantity: 'Quantity',
  remove: 'Remove',
  days: 'Days',
  hours: 'Hrs',
  minutes: 'Min',
  seconds: 'Sec',
  live: 'LIVE',
  loading: 'Loading',
  notifications: 'Notifications',
} as const;

// BN-REVIEW: all kit strings below need a native Bangla check.
const bn: Record<keyof typeof en, string> = {
  close: 'বন্ধ করুন',
  prev: 'আগেরটি',
  next: 'পরেরটি',
  page: 'পৃষ্ঠা',
  pagination: 'পৃষ্ঠা নম্বর',
  increase: 'পরিমাণ বাড়ান',
  decrease: 'পরিমাণ কমান',
  quantity: 'পরিমাণ',
  remove: 'সরান',
  days: 'দিন',
  hours: 'ঘণ্টা',
  minutes: 'মিনিট',
  seconds: 'সেকেন্ড',
  live: 'লাইভ',
  loading: 'লোড হচ্ছে',
  notifications: 'বিজ্ঞপ্তি',
};

export type KitStrings = Record<keyof typeof en, string>;
export function kit(lang: Lang = 'en'): KitStrings {
  return lang === 'bn' ? bn : en;
}
