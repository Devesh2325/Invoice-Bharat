import type { Metadata } from 'next';
import TemplatesClient from '@/components/marketing/templates-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/templates',
    title: 'Free Invoice Templates (A4 PDF)',
    description:
      'Browse printable A4 invoice, estimate, quote, credit note, and regional GST, VAT & sales tax templates ready for PDF export.',
  });
}

export default function TemplateGalleryPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Templates', path: '/templates' },
        ])}
      />
      <TemplatesClient />
    </>
  );
}
