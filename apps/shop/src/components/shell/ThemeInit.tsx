'use client';
import { useLayoutEffect } from 'react';

/**
 * Sets html[data-theme] when the layout's inline script did not run. Next builds "not found" pages
 * in the browser (the server only sends an empty error shell), and scripts React inserts there are
 * never executed, so those pages would always be light. A layout effect runs before paint.
 */
export function ThemeInit() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme) return;
    const saved = document.cookie.match(/(?:^|; )bdc_theme=(light|dark)/)?.[1];
    const system = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.theme = saved ?? system;
  }, []);
  return null;
}
