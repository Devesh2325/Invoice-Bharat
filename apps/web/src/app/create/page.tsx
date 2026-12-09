import type { Metadata } from 'next';
import { DocumentBuilder } from '@/components/document/document-builder';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/create',
    title: 'Free Invoice Generator',
    description:
      'Create GST, VAT & sales tax invoices online without sign-up. Calculate CGST/SGST/IGST, add UPI QR codes, and download A4 PDFs.',
  });
}

export default function CreateInvoicePage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <div className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Create Invoice', path: '/create' },
        ])}
      />
      <h1 className="sr-only">Free Online Invoice Generator</h1>
      <DocumentBuilder />
    </div>
  );
}
