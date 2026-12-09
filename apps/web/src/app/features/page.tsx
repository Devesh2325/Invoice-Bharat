import type { Metadata } from 'next';
import FeaturesClient from '@/components/marketing/features-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/features',
    title: 'Invoicing Features & Tax Tools',
    description:
      'Explore automatic CGST/SGST/IGST math, multi-currency precision, UPI QR codes, PDF/Excel/CSV export, and estimate-to-invoice tools.',
  });
}

export default function FeaturesPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Features', path: '/features' },
        ])}
      />
      <FeaturesClient />
    </>
  );
}
