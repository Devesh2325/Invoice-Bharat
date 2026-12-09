import type { Metadata } from 'next';
import PrivacyClient from '@/components/marketing/privacy-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';
import { siteConfig } from '@/config/site';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/privacy',
    title: 'Privacy Policy',
    description: `Read the ${siteConfig.brandName} Privacy Policy covering browser-local anonymous invoices, workspace data, cookies, and payments.`,
  });
}

export default function PrivacyPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ])}
      />
      <PrivacyClient />
    </>
  );
}
