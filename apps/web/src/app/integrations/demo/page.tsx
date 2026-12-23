import type { Metadata } from 'next';
import EmbedDemoClient from '@/components/marketing/embed-demo-client';
import { buildPublicMetadata } from '@/lib/seo/metadata';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/integrations/demo',
    title: 'Live Embed Demo',
    description: 'Try the invoice editor running inside a sample app, and see the invoice data your own app would receive.',
  });
}

export default function EmbedDemoPage() {
  return <EmbedDemoClient />;
}
