import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Bricolage_Grotesque, Hind_Siliguri, Inter } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { AnnouncementBar } from '~/components/shell/AnnouncementBar';
import { BottomNav } from '~/components/shell/BottomNav';
import { Footer } from '~/components/shell/Footer';
import { Header } from '~/components/shell/Header';
import { Maintenance } from '~/components/shell/Maintenance';
import { UtilityBar } from '~/components/shell/UtilityBar';
import { Toaster } from '~/components/v2/Toaster';
import { ServiceWorkerRegister } from '~/features/account/ServiceWorkerRegister';
import { RefCapture } from '~/features/affiliate/RefCapture';
import { CartDrawer } from '~/features/cart/CartDrawer';
import { getCategoryTree } from '~/features/home/data';
import { fetchFooterPages } from '~/features/pages/data';
import { MobileMenu } from '~/features/shell/MobileMenu';
import { dict } from '~/i18n';
import { getSite } from '~/lib/api';
import { SITE_URL } from '~/lib/env';
import { type LangProps, routeParams } from '~/lib/lang';
import '~/styles/tokens.css';
import '~/styles/base.css';
import '~/styles/v2/tokens.css';
import '~/styles/v2/primitives.css';

// Fonts per shop-v2 (C101): Bricolage Grotesque (display) + Inter (body); Bangla: Anek Bangla (display) + Hind Siliguri (body).
// Self-hosted by next/font at build time. Variables are read by styles/v2/tokens.css (--bdc-font-*).
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});
const anek = Anek_Bangla({
  subsets: ['bengali', 'latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-anek',
  display: 'swap',
  preload: false,
});
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind',
  display: 'swap',
  preload: false,
});
const FONT_VARS = [bricolage, inter, anek, hind].map((f) => f.variable).join(' ');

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
    { media: '(prefers-color-scheme: light)', color: '#312e81' },
    { media: '(prefers-color-scheme: dark)', color: '#1e1b4b' },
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
  const [site, tree, pages] = await Promise.all([getSite(), getCategoryTree(), fetchFooterPages()]);
  const d = dict(lang);

  return (
    <html lang={lang} className={FONT_VARS} suppressHydrationWarning>
      <body className="bdc-root">
        {/* beforeInteractive: emitted in <head> on the server, runs before first paint (no theme flash) */}
        <Script id="bdc-theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        {site?.maintenance.enabled ? (
          <Maintenance lang={lang} site={site} />
        ) : (
          <>
            <a className="skip" href="#main">
              {d.skip}
            </a>
            <AnnouncementBar lang={lang} site={site} />
            <UtilityBar lang={lang} site={site} hasFaq={pages.some((p) => p.slug === 'faq')} />
            <Header lang={lang} site={site} />
            <main id="main">{children}</main>
            <Footer lang={lang} site={site} />
            <BottomNav lang={lang} />
            <CartDrawer lang={lang} />
            <MobileMenu lang={lang} site={site} tree={tree} />
            <Toaster lang={lang} />
            <ServiceWorkerRegister />
            <RefCapture />
          </>
        )}
      </body>
    </html>
  );
}
