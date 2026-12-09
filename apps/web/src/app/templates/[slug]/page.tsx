import type { Metadata } from 'next';
import { resolveTemplateId } from '@invoice/core';
import { TEMPLATES } from '@invoice/theme';
import TemplateDetailClient from '@/components/marketing/template-detail-client';
import { TemplateGuideSection } from '@/components/marketing/template-guide-section';
import { JsonLd } from '@/components/seo/json-ld';
import { getTemplateGuide } from '@/content/template-guides';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo/schema';

interface TemplatePageProps {
  params: { slug: string };
}

export function generateMetadata({ params }: TemplatePageProps): Metadata {
  const rawSlug = params?.slug || '';
  const resolved = resolveTemplateId(rawSlug.toLowerCase());
  const template = TEMPLATES[resolved];

  if (!template) {
    if (rawSlug === 'blank' || rawSlug === 'blank_invoice') {
      return buildPublicMetadata({
        path: `/templates/${rawSlug}`,
        title: 'Blank Invoice Template (PDF)',
        description:
          'Download a clean, printable blank invoice template for PDF, Word, Excel, or customize it free online with auto tax math.',
      });
    }
    return buildPublicMetadata({
      path: `/templates/${rawSlug}`,
      title: 'Invoice Template Not Found',
      description: 'Browse free printable invoice, estimate, and tax document templates.',
    });
  }

  return buildPublicMetadata({
    path: `/templates/${template.id}`,
    title: `${template.name} Template`,
    description: template.description,
  });
}

export default function TemplateDetailPage({ params }: TemplatePageProps) {
  const rawSlug = params?.slug || '';
  const resolved = resolveTemplateId(rawSlug.toLowerCase());
  const template = TEMPLATES[resolved] || (rawSlug === 'blank' || rawSlug === 'blank_invoice' ? TEMPLATES.modern : undefined);
  const guide = template ? getTemplateGuide(template.id) : undefined;
  const siteUrl = resolveRequestSiteUrl();
  const displayName =
    template?.name ||
    (rawSlug === 'blank' || rawSlug === 'blank_invoice' ? 'Blank Invoice Template' : 'Template');

  const schemas: Array<Record<string, unknown>> = [
    buildBreadcrumbSchema(siteUrl, [
      { name: 'Home', path: '/' },
      { name: 'Templates', path: '/templates' },
      { name: displayName, path: `/templates/${template?.id || rawSlug}` },
    ]),
  ];
  if (guide?.faqs?.length) {
    schemas.push(buildFaqSchema(guide.faqs));
  }

  return (
    <>
      <JsonLd data={schemas} />
      <TemplateDetailClient
        guideSlot={
          guide && template ? <TemplateGuideSection guide={guide} templateId={template.id} /> : undefined
        }
      />
    </>
  );
}
