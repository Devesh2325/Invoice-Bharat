import type { Metadata } from 'next';
import TermsClient from '@/components/marketing/terms-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';
import { siteConfig } from '@/config/site';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/terms',
    title: 'Terms of Service',
    description: `Terms of Service for using ${siteConfig.brandName}, free invoicing tools, paid workspaces, and customer billing responsibilities.`,
  });
}

export default function TermsPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Terms of Service', path: '/terms' },
        ])}
      />
      <TermsClient />
    </>
  );
}
