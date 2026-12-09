import type { Metadata } from 'next';
import ContactClient from '@/components/marketing/contact-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/contact',
    title: 'Contact Support',
    description:
      'Contact our support team for questions about invoice templates, tax formatting, workspace billing, or reporting abuse.',
  });
}

export default function ContactPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ])}
      />
      <ContactClient />
    </>
  );
}
