import type { Lang } from '~/i18n';
import { homeBn } from './strings.bn';
import { homeEn } from './strings.en';

/** Home strings that are not in the shared dictionary. */
export const homeText = (lang: Lang) => (lang === 'bn' ? homeBn : homeEn);
