'use client';
import { usePathname } from 'next/navigation';
import type { Lang } from '~/i18n';
import { switchLangPath } from '~/i18n/routing';

/** One-tap language switch for the mobile header (shows the language you would switch to). */
export function MobileLangLink({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const to: Lang = lang === 'bn' ? 'en' : 'bn';
  return (
    <a
      className="bdc-ibtn bdc-mob"
      style={{ fontWeight: 700, fontSize: 13 }}
      href={switchLangPath(pathname, to)}
      hrefLang={to}
      lang={to}
      onClick={(e) => {
        e.preventDefault();
        window.location.assign(
          switchLangPath(window.location.pathname, to) +
            window.location.search +
            window.location.hash,
        );
      }}
    >
      {to === 'bn' ? 'বাং' : 'EN'}
    </a>
  );
}
