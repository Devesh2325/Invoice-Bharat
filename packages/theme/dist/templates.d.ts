import { DocumentType } from '@invoice/core';
export type TemplateCategory = 'international' | 'style' | 'documents';
export interface DocumentTemplateMeta {
    id: string;
    name: string;
    description: string;
    category: TemplateCategory;
    categoryLabel: string;
    defaultTokens: {
        primaryColor: string;
        fontFamily: 'sans' | 'serif' | 'mono';
    };
}
export declare const TEMPLATE_CATEGORIES: {
    id: TemplateCategory;
    label: string;
}[];
/**
 * The templates people can choose. Each one is a different design in INVOICE_TEMPLATES.
 * Older IDs are mapped in LEGACY_TEMPLATE_IDS, and retired designs stay in INVOICE_TEMPLATES,
 * so saved invoices keep rendering. To add a template, add it to both lists.
 */
export declare const TEMPLATES: Record<string, DocumentTemplateMeta>;
/** Templates made for one document type. Choosing one sets the type, so the two can't contradict each other. */
export declare const TEMPLATE_DOCUMENT_TYPES: Record<string, DocumentType>;
export declare function getTemplate(id?: string): DocumentTemplateMeta;
export declare function getTemplatesByCategory(): {
    category: TemplateCategory;
    label: string;
    templates: DocumentTemplateMeta[];
}[];
