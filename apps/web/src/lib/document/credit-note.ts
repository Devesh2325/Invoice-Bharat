import {
  DEFAULT_NUMBERING_RULES,
  DocumentModel,
  getCurrencyTaxProfile,
  getNextSequenceNumber,
  resolveTemplateId,
} from '@invoice/core';
import { TEMPLATE_DOCUMENT_TYPES } from '@invoice/theme';

/**
 * A credit note for the full amount of an invoice, ready to edit down for a partial one. Paid
 * invoices are corrected this way, so the original and its payments stay on record.
 */
export function createCreditNote(invoice: DocumentModel, documents: DocumentModel[]): DocumentModel {
  const creditNotes = documents.filter((doc) => doc.type === 'credit_note');
  const { number } = getNextSequenceNumber(
    creditNotes.map((doc) => doc.documentNumber),
    { ...DEFAULT_NUMBERING_RULES.credit_note, nextNumber: creditNotes.length + 1 }
  );
  const linkedType = TEMPLATE_DOCUMENT_TYPES[resolveTemplateId(invoice.templateId)];
  const now = new Date().toISOString();
  return {
    ...invoice,
    id: `doc_${Date.now()}`,
    type: 'credit_note',
    documentNumber: number,
    referenceNumber: invoice.documentNumber,
    invoiceName: `Credit note for ${invoice.documentNumber}`,
    status: 'pending',
    issueDate: now.split('T')[0],
    dueDate: undefined,
    templateId:
      linkedType && linkedType !== 'credit_note'
        ? getCurrencyTaxProfile(invoice.currency).defaultTemplateId
        : invoice.templateId,
    payments: [],
    refunds: [],
    auditHistory: [],
    summary: {
      ...invoice.summary,
      amountPaid: 0,
      refundedAmount: 0,
      netAmountPaid: 0,
      balanceDue: invoice.summary.grandTotal,
    },
    createdAt: now,
    updatedAt: now,
  };
}
