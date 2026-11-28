import type { Lang } from '~/i18n';

const en = {
  updated: 'Last updated {date}',
  onThisPage: 'On this page',
  needHelp: 'Still need help?',
  needHelpBody: 'Call or write to us and we will get back to you.',
  call: 'Call us',
  writeUs: 'Email us',
};

// BN-REVIEW: native Bangla check needed.
const bn: typeof en = {
  updated: 'সর্বশেষ হালনাগাদ {date}',
  onThisPage: 'এই পাতায়',
  needHelp: 'আরও সাহায্য লাগবে?',
  needHelpBody: 'আমাদের ফোন করুন বা লিখুন, আমরা উত্তর দেব।',
  call: 'ফোন করুন',
  writeUs: 'ইমেইল করুন',
};

export type PagesText = typeof en;
export function pagesText(lang: Lang): PagesText {
  return lang === 'bn' ? bn : en;
}
