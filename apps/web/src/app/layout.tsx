import type { Metadata, Viewport } from 'next';
import dynamic from 'next/dynamic';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { siteConfig, isTodoPlaceholder } from '@/config/site';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { fitMetaDescription } from '@/lib/seo/metadata';
import { TenantProvider } from '@/lib/auth/tenant-context';
import { PlatformProvider } from '@/lib/platform/platform-provider';
import { ThemeProvider } from '@/lib/theme/theme-provider';
import { I18nProvider } from '@/lib/i18n/i18n-context';
import { Toaster } from '@/components/ui/toaster';
import { NavigationProgress } from '@/components/layout/navigation-progress';

const CommandPalette = dynamic(
  () => import('@/components/ui/command-palette').then((mod) => mod.CommandPalette),
  { ssr: false }
);
const AnalyticsScripts = dynamic(
  () => import('@/components/analytics/analytics-scripts').then((mod) => mod.AnalyticsScripts),
  { ssr: false }
);
const AdScript = dynamic(
  () => import('@/components/ads/ad-script').then((mod) => mod.AdScript),
  { ssr: false }
);
const CookieConsentBanner = dynamic(
  () => import('@/components/privacy/cookie-consent-banner').then((mod) => mod.CookieConsentBanner),
  { ssr: false }
);

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export function generateMetadata(): Metadata {
  const siteUrl = resolveRequestSiteUrl();
  const titleDefault = `${siteConfig.brandName} — ${siteConfig.tagline}`;
  const authorName = isTodoPlaceholder(siteConfig.legalEntityName)
    ? `${siteConfig.brandName} Team`
    : siteConfig.legalEntityName;
  const desc = fitMetaDescription(siteConfig.description, 160);

  return {
    metadataBase: new URL(siteUrl),
    applicationName: siteConfig.brandName,
    title: {
      default: titleDefault,
      template: `%s | ${siteConfig.brandName}`,
    },
    description: desc,
    keywords: [
      'invoice generator',
      'gst invoice',
      'purchase order',
      'estimate generator',
      'upi payment qr',
      'pdf invoice',
    ],
    authors: [{ name: authorName }],
    openGraph: {
      title: titleDefault,
      description: desc,
      url: siteUrl,
      siteName: siteConfig.brandName,
      type: 'website',
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: `${siteConfig.brandName} — ${siteConfig.ogImageText}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: titleDefault,
      description: desc,
      images: ['/opengraph-image'],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#090d16' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme before first paint, so pages don't flash the wrong one. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('billcraft_theme');if(t==='dark'||((t==='system'||!t)&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased text-foreground">
        <NavigationProgress />
        <ThemeProvider>
          <I18nProvider>
            <TenantProvider>
              <PlatformProvider>
                {children}
                <CommandPalette />
                <AnalyticsScripts />
                <AdScript />
                <CookieConsentBanner />
                <Toaster />
              </PlatformProvider>
            </TenantProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
