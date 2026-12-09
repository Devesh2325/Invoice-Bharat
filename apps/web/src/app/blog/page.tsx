import type { Metadata } from 'next';
import BlogIndexClient from '@/components/marketing/blog-index-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/blog',
    title: 'Invoicing & GST Guides Blog',
    description:
      'Practical guides on GST invoice rules, CGST vs IGST, HSN/SAC codes, invoice numbering, UPI QR payments, and freelancer billing.',
  });
}

export default function BlogIndexPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ])}
      />
      <BlogIndexClient />
    </>
  );
}
