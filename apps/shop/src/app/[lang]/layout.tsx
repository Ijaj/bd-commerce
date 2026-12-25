import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Bricolage_Grotesque, Hind_Siliguri, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { AnnouncementBar } from '~/components/shell/AnnouncementBar';
import { BottomNav } from '~/components/shell/BottomNav';
import { Footer } from '~/components/shell/Footer';
import { Header } from '~/components/shell/Header';
import { Maintenance } from '~/components/shell/Maintenance';
import { ThemeInit } from '~/components/shell/ThemeInit';
import { UtilityBar } from '~/components/shell/UtilityBar';
import { ToastProvider } from '~/components/ui';
import { ServiceWorkerRegister } from '~/features/account/ServiceWorkerRegister';
import { RefCapture } from '~/features/affiliate/RefCapture';
import { dict } from '~/i18n';
import { getSite } from '~/lib/api';
import { SITE_URL } from '~/lib/env';
import { type LangProps, routeParams } from '~/lib/lang';
import '~/styles/tokens.css';
import '~/styles/base.css';

// Fonts (storefront v2): Bricolage Grotesque for display, Inter for text, Anek Bangla / Hind Siliguri for Bangla.
// The CSS variables are consumed by --bdc-font-display / --bdc-font-body in styles/tokens.css.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: 'variable',
  axes: ['opsz'],
  variable: '--font-bricolage',
  display: 'swap',
});
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind',
  display: 'swap',
});
const anek = Anek_Bangla({
  subsets: ['bengali', 'latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-anek',
  display: 'swap',
});

// No `dynamicParams = false` here: child segments inherit it and Next 16 then 404s every
// /p/[slug] not built ahead. Unknown languages 404 via routeParams() instead.
// Safety net: if the API was down at build time (getSite fails open), static pages still refresh.
export const revalidate = 60;
export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'bn' }];
}

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: 'ShopName', template: '%s | ShopName' },
    description: dict(lang).footer.about,
    applicationName: 'ShopName',
    manifest: '/manifest.webmanifest',
    icons: { icon: '/icons/icon.svg', apple: '/icons/apple-touch-icon.png' },
    openGraph: { siteName: 'ShopName', locale: lang === 'bn' ? 'bn_BD' : 'en_BD', type: 'website' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5fb' },
    { media: '(prefers-color-scheme: dark)', color: '#0d0c1a' },
  ],
};

/**
 * Runs in <head> before first paint: theme = bdc_theme cookie, else the system preference.
 * Done client-side on purpose: reading cookies() in the layout would make every page dynamic
 * and kill ISR caching of catalog pages.
 */
const THEME_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )bdc_theme=(light|dark)/);var t=m?m[1]:(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}})()`;

export default async function RootLayout({
  children,
  params,
}: LangProps & { children: ReactNode }) {
  const { lang } = await routeParams(params);
  const site = await getSite();
  const d = dict(lang);

  return (
    <html
      lang={lang}
      className={`${bricolage.variable} ${inter.variable} ${hind.variable} ${anek.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static constant, no user input */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ThemeInit />
        {site?.maintenance.enabled ? (
          <Maintenance lang={lang} site={site} />
        ) : (
          <ToastProvider>
            <a className="skip" href="#main">
              {d.skip}
            </a>
            <AnnouncementBar lang={lang} site={site} />
            <UtilityBar lang={lang} hotline={site?.contact?.hotline} />
            <Header lang={lang} hotline={site?.contact?.hotline} />
            <main id="main">{children}</main>
            <Footer lang={lang} contact={site?.contact} />
            <BottomNav lang={lang} />
            <ServiceWorkerRegister />
            <RefCapture />
          </ToastProvider>
        )}
      </body>
    </html>
  );
}
