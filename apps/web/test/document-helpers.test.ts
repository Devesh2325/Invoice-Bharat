import { describe, expect, it } from 'vitest';
import { calculateDocument, computeEffectiveInvoiceStatus, type DocumentModel } from '@invoice/core';
import { getCurrencyAmounts } from '../src/components/ui/currency-amounts';
import { createCreditNote } from '../src/lib/document/credit-note';

const { items, summary } = calculateDocument({
  currency: 'INR',
  items: [{ description: 'Design', quantity: 1, unitPrice: 1000, taxRate: 18 }],
  amountPaid: 1180,
});
const invoice = {
  id: 'doc_1',
  type: 'invoice',
  documentNumber: 'INV-2026-0007',
  status: 'paid',
  currency: 'INR',
  templateId: 'in-gst',
  issueDate: '2026-01-01',
  dueDate: '2026-01-31',
  items,
  summary,
  payments: [{ id: 'p1', amount: 1180, paymentDate: '2026-01-05', paymentMethod: 'upi' }],
} as unknown as DocumentModel;

describe('credit notes', () => {
  it('credits the full invoice and leaves its payments behind', () => {
    const note = createCreditNote(invoice, [invoice]);
    expect(note).toMatchObject({ type: 'credit_note', referenceNumber: 'INV-2026-0007', payments: [], dueDate: undefined });
    expect(note.summary).toMatchObject({ grandTotal: 1180, amountPaid: 0, balanceDue: 1180 });
    expect(note.documentNumber).not.toBe(invoice.documentNumber);
    expect(invoice.payments).toHaveLength(1);
  });

  it('gives the next one a new number', () => {
    const first = createCreditNote(invoice, [invoice]);
    expect(createCreditNote(invoice, [invoice, first]).documentNumber).not.toBe(first.documentNumber);
  });

  it('is never overdue', () => {
    const late = { ...createCreditNote(invoice, []), dueDate: '2020-01-01' };
    expect(computeEffectiveInvoiceStatus(late)).toBe('pending');
  });
});

describe('totals on screen', () => {
  it('shows rupees as rupees and keeps currencies apart', () => {
    const totals = [
      { currency: 'INR', invoiced: 207090 },
      { currency: 'USD', invoiced: 50 },
    ] as Parameters<typeof getCurrencyAmounts>[0];
    const amounts = getCurrencyAmounts(totals, 'invoiced', 'INR');
    expect(amounts).toHaveLength(2);
    expect(amounts[0]).toContain('₹');
    expect(amounts[0]).toContain('2,07,090');
    expect(amounts[1]).toContain('$50');
  });
});
