import type { Metadata } from 'next';
import WhiteLabelClient from '@/components/marketing/white-label-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/white-label',
    title: 'White-Label Invoicing',
    description:
      'Use your own company name, logo, accent colors, and support contact across workspace dashboards and shared invoice links.',
  });
}

export default function WhiteLabelPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'White-Label', path: '/white-label' },
        ])}
      />
      <WhiteLabelClient />
    </>
  );
}
