import { APP_CONFIG, DocumentModel } from '@invoice/core';

/** What the document is called, such as "Tax Invoice" or "Estimate", including names the user has changed. */
export const getDocumentTitle = (doc: Pick<DocumentModel, 'type' | 'customTerminology'>): string =>
  doc.customTerminology?.[doc.type] || APP_CONFIG.defaultTerminology[doc.type] || 'Invoice';
