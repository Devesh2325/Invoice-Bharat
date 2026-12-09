import type { Metadata } from 'next';
import EditInvoiceClient from '@/components/document/edit-invoice-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Edit Document',
  'Edit an existing saved invoice, estimate, purchase order, or credit note.'
);

export default function EditInvoicePage() {
  return <EditInvoiceClient />;
}
