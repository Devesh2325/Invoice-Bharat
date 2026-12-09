import type { Metadata } from 'next';
import ShareInvoiceClient from '@/components/document/share-invoice-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Shared Invoice View',
  'View and download a shared invoice document.'
);

export default function PublicShareInvoicePage() {
  return <ShareInvoiceClient />;
}
