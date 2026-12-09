import type { Metadata } from 'next';
import AboutClient from '@/components/marketing/about-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';
import { siteConfig } from '@/config/site';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/about',
    title: 'About Us',
    description: `Learn how ${siteConfig.brandName} helps small businesses and freelancers generate accurate GST, VAT, and sales tax invoices.`,
  });
}

export default function AboutPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />
      <AboutClient />
    </>
  );
}
