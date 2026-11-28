'use client';
import { usePathname } from 'next/navigation';
import { NotFoundView } from '~/features/pages/StateViews';
import { langFromPathname } from '~/i18n/routing';

// not-found.tsx gets no route params, so the language comes from the browser path.
export default function NotFound() {
  const lang = langFromPathname(usePathname());
  return <NotFoundView lang={lang} />;
}
