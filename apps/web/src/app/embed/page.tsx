import type { Metadata } from 'next';
import EmbedClient from '@/components/document/embed-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Embedded Invoice Editor',
  'Embedded invoice studio iframe.'
);

export default function EmbedPage() {
  return <EmbedClient />;
}
