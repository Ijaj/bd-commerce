'use client';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import s from './ThemeToggle.module.css';

/** Sets the theme on <html> and persists it in the bdc_theme cookie (the layout's inline script applies it pre-paint). */
export function setTheme(next: 'light' | 'dark') {
  document.documentElement.dataset.theme = next;
  // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API is not available on older Android browsers
  document.cookie = `bdc_theme=${next}; path=/; max-age=31536000; samesite=lax`;
}

export function toggleTheme() {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}

/** Light/dark icon button. The icon is picked by CSS from html[data-theme], so there is no flash. */
export function ThemeToggle({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <button
      className={`bdc-ibtn ${className ?? ''}`}
      type="button"
      onClick={toggleTheme}
      aria-label={dict(lang).shell.toggleTheme}
    >
      <span className={s.sun}>
        <Icon name="sun" size={18} />
      </span>
      <span className={s.moon}>
        <Icon name="moon" size={18} />
      </span>
    </button>
  );
}
