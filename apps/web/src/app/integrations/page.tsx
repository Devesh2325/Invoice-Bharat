import type { Metadata } from 'next';
import IntegrationsClient from '@/components/marketing/integrations-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/integrations',
    title: 'Embeddable Invoice Integrations',
    description:
      'Embed our invoice editor into React, Next.js, Vue, Angular, PHP, Python, Node, Java, or WordPress apps on eligible plans.',
  });
}

export default function IntegrationsPage() {
  const siteUrl = resolveRequestSiteUrl();
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Integrations', path: '/integrations' },
        ])}
      />
      <IntegrationsClient />
    </>
  );
}
