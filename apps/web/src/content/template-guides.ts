import { countWords } from '@/lib/content/markdown';
import { STYLE_AND_DOC_TEMPLATE_GUIDES, type TemplateGuide } from './template-guides-style';
import { INTL_TEMPLATE_GUIDES_A } from './template-guides-intl-a';
import { INTL_TEMPLATE_GUIDES_B } from './template-guides-intl-b';

export type { TemplateFaq, TemplateGuide } from './template-guides-style';

export const TEMPLATE_GUIDES: Record<string, TemplateGuide> = {
  ...STYLE_AND_DOC_TEMPLATE_GUIDES,
  ...INTL_TEMPLATE_GUIDES_A,
  ...INTL_TEMPLATE_GUIDES_B,
};

export function getTemplateGuide(id: string): TemplateGuide | undefined {
  return TEMPLATE_GUIDES[id];
}

export function countTemplateGuideWords(guide: TemplateGuide): number {
  const parts: string[] = [
    guide.headline,
    ...guide.whoItIsFor,
    ...guide.mandatoryFields.flatMap((f) => [f.label, f.detail]),
    guide.workedExample.summary,
    ...guide.workedExample.rows.flatMap((r) => [r.item, r.qty, r.rate, r.tax, r.total]),
    guide.workedExample.conclusion,
    guide.taxNote || '',
    ...guide.faqs.flatMap((f) => [f.q, f.a]),
  ];
  return countWords(parts.join(' '));
}
