'use client';
import { useEffect, useState } from 'react';
import { IconButton } from '~/components/ui/Button';
import { Switch } from '~/components/ui/Fields';
import { Icon } from '~/components/ui/Icon';
import { dict, type Lang } from '~/i18n';

/** Applies a theme: html[data-theme] now, bdc_theme cookie for the next visit (the inline script in the layout reads it pre-paint). */
function applyTheme(next: 'light' | 'dark') {
  document.documentElement.dataset.theme = next;
  // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API is not available on older Android browsers
  document.cookie = `bdc_theme=${next}; path=/; max-age=31536000; samesite=lax`;
}

/** Current theme, kept in sync with html[data-theme] (set before paint by the layout script). */
function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.dataset.theme === 'dark');
    read();
    const obs = new MutationObserver(read);
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return { dark, toggle: () => applyTheme(dark ? 'light' : 'dark') };
}

/** Round light/dark button (sun while dark, moon while light, like the design). */
export function ThemeToggle({ lang }: { lang: Lang }) {
  const { dark, toggle } = useTheme();
  return (
    <IconButton label={dict(lang).shell.toggleTheme} onClick={toggle}>
      <Icon name={dark ? 'sun' : 'moon'} size={20} />
    </IconButton>
  );
}

/** Dark-mode switch for the mobile drawer. */
export function ThemeSwitch({ lang }: { lang: Lang }) {
  const { dark, toggle } = useTheme();
  return <Switch checked={dark} onChange={toggle} label={dict(lang).shell.darkMode} />;
}
