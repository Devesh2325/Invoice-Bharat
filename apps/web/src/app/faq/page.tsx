import type { Metadata } from 'next';
import FaqPageClient from '@/components/marketing/faq-page-client';
import { PAGE_FAQS } from '@/content/faqs';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo/schema';
import { JsonLd } from '@/components/seo/json-ld';
import { siteConfig } from '@/config/site';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/faq',
    title: 'Frequently Asked Questions',
    description: `Answers on free invoicing without sign-up, GST CGST/SGST/IGST math, UPI QR codes, local storage, and ${siteConfig.brandName} plans.`,
  });
}

export default function FaqPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={[
          buildFaqSchema(PAGE_FAQS),
          buildBreadcrumbSchema(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'FAQ', path: '/faq' },
          ]),
        ]}
      />
      <FaqPageClient />
    </>
  );
}
