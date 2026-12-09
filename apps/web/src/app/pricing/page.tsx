import type { Metadata } from 'next';
import PricingClient from '@/components/marketing/pricing-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/pricing',
    title: 'Simple Invoicing Pricing',
    description:
      'Compare Free, Pro, and Enterprise plans. Generate invoices free with no sign-in or upgrade for unlimited documents and watermark removal.',
  });
}

export default function PricingPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ])}
      />
      <PricingClient />
    </>
  );
}
