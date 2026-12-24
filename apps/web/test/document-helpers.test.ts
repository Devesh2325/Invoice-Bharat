import { describe, expect, it } from 'vitest';
import { calculateDocument, computeEffectiveInvoiceStatus, type DocumentModel } from '@invoice/core';
import { getCurrencyAmounts } from '../src/components/ui/currency-amounts';
import { createCreditNote } from '../src/lib/document/credit-note';
import { switchCurrencyFields, type CurrencyFields } from '../src/lib/document/currency-switch';
import { buildShareMessages } from '../src/lib/document/share-message';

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

describe('share messages', () => {
  const messages = (patch: object, totals: object = {}) =>
    buildShareMessages(
      { ...invoice, client: { name: 'Asha' }, sender: { name: 'Shop' }, ...patch, summary: { ...summary, ...totals } } as DocumentModel,
      'https://example.com/share/x'
    );

  it('ask only for what is still owed, and never mention an attachment or paying online', () => {
    const paid = messages({});
    expect(paid.textWithLink).toContain('paid in full');
    expect(paid.textWithLink).not.toContain('Due date');
    expect(messages({}, { amountPaid: 180, balanceDue: 1000 }).text).toContain('Balance due: ₹1,000.00 of ₹1,180.00');
    expect(messages({}, { amountPaid: 1180, refundedAmount: 200, balanceDue: 0 }).text).toContain('Refunded to you: ₹200.00');
    for (const { textWithLink, emailBody } of [paid, messages({}, { amountPaid: 0, balanceDue: 1180 })]) {
      expect(textWithLink + emailBody).not.toMatch(/attached|pay online/i);
      expect(emailBody).toContain('https://example.com/share/x');
    }
  });

  it('call each document by its name', () => {
    const estimate = messages({ type: 'estimate', documentNumber: 'EST-1' }, { amountPaid: 0, balanceDue: 1180 });
    expect(estimate.subject).toBe('Estimate EST-1 from Shop');
    expect(estimate.text).toContain('Valid until: 2026-01-31');
    expect(estimate.text).not.toContain('due');
  });
});

describe('changing the currency', () => {
  const fields: CurrencyFields = {
    sender: { state: '27 - Maharashtra', country: 'India', taxId: '' },
    client: { name: 'Asha', state: '29 - Karnataka', country: 'India', taxId: '29AAPFU0939F1ZR' },
    items: { a: { hsnCode: '9401', taxRate: 18 } },
  };

  it('clears Indian tax details for another country, says so, and brings them back', () => {
    const memory = new Map();
    const inYen = switchCurrencyFields({ from: 'INR', to: 'JPY', fields, memory, keepSender: false });
    expect(inYen.cleared).toBe(true);
    expect(inYen.fields.client).toMatchObject({ country: 'Japan', taxId: '' });
    const back = switchCurrencyFields({ from: 'JPY', to: 'INR', fields: inYen.fields, memory, keepSender: false });
    expect(back.fields).toEqual(fields);
    expect(back.cleared).toBe(false);
  });

  it('keeps what was typed after the switch', () => {
    const memory = new Map();
    const { fields: inYen } = switchCurrencyFields({ from: 'INR', to: 'JPY', fields, memory, keepSender: true });
    expect(inYen.sender).toEqual(fields.sender);
    const edited = { ...inYen, client: { ...inYen.client, country: 'France', state: '', taxId: 'FR123' } };
    expect(switchCurrencyFields({ from: 'JPY', to: 'INR', fields: edited, memory, keepSender: true }).fields.client).toEqual(edited.client);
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
