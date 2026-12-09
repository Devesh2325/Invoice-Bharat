import type { Metadata } from 'next';
import HistoryClient from '@/components/document/history-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Saved Invoices History',
  'View, duplicate, edit, and export invoices saved locally in your browser.'
);

export default function DocumentHistoryPage() {
  return <HistoryClient />;
}
