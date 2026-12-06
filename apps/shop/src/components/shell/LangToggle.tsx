'use client';
import { usePathname } from 'next/navigation';
import { dict, type Lang } from '~/i18n';
import { switchLangPath } from '~/i18n/routing';

/** EN | বাং switch (v2 `bdc-lang`). Same page in the other language; keeps ?query and #hash on click. */
export function LangToggle({ lang, deep = false }: { lang: Lang; deep?: boolean }) {
  const pathname = usePathname();
  const go = (to: Lang) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.location.assign(
      switchLangPath(window.location.pathname, to) + window.location.search + window.location.hash,
    );
  };
  return (
    <div
      className={`bdc-lang${deep ? ' bdc-lang--deep' : ''}`}
      role="group"
      aria-label={dict(lang).shell.language}
    >
      <a
        href={switchLangPath(pathname, 'en')}
        hrefLang="en"
        lang="en"
        className={lang === 'en' ? 'is-on' : undefined}
        aria-current={lang === 'en' ? 'true' : undefined}
        onClick={go('en')}
      >
        EN
      </a>
      <a
        href={switchLangPath(pathname, 'bn')}
        hrefLang="bn"
        lang="bn"
        className={lang === 'bn' ? 'is-on' : undefined}
        aria-current={lang === 'bn' ? 'true' : undefined}
        onClick={go('bn')}
      >
        বাং
      </a>
    </div>
  );
}
