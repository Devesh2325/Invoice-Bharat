import { describe, expect, it } from 'vitest';
import { DocumentModel, PaymentRecord } from '../src/types/document';
import { countryForState, gstinCheckCharacter, usesGstin, validateGstin } from '../src/types/india-gst';
import {
  addPaymentRecord,
  findPaymentWithReference,
  getDocumentProblems,
  hasPayments,
  totalsByCurrency,
  withRecordedAmounts,
} from '../src/calculations/document-records';
import { calculateDocument } from '../src/calculations/financial-engine';
import { DEFAULT_NUMBERING_RULES, formatDocumentNumber } from '../src/numbering/index';

const payment = (amount: number, reference = ''): PaymentRecord => ({
  id: `pay_${amount}_${reference}`,
  documentId: 'doc',
  amount,
  paymentDate: '2026-12-01',
  paymentMethod: 'bank_transfer',
  reference,
  createdAt: '2026-12-01T00:00:00Z',
});

const makeDoc = (total: number, patch: Partial<DocumentModel> = {}): DocumentModel => {
  const { items, summary } = calculateDocument({
    currency: patch.currency || 'INR',
    items: [{ description: 'Work', quantity: 1, unitPrice: total }],
  });
  return {
    id: 'doc',
    type: 'invoice',
    status: 'pending',
    documentNumber: 'INV-1',
    issueDate: '2026-12-01',
    dueDate: '2999-01-01',
    currency: 'INR',
    sender: { name: 'Seller' },
    client: { id: 'c', type: 'customer', name: 'Buyer' },
    items,
    summary,
    templateId: 'in-gst',
    payments: [],
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...patch,
  };
};

describe('validateGstin', () => {
  it('accepts real numbers and an empty one', () => {
    expect(validateGstin('27AAPFU0939F1ZV')).toEqual({ valid: true });
    expect(validateGstin('29aagcb7383j1z4')).toEqual({ valid: true });
    expect(validateGstin('  ')).toEqual({ valid: true });
  });

  it('rejects the wrong length, format, state code and check character', () => {
    expect(validateGstin('ABC123').error).toContain('15 characters');
    expect(validateGstin('27AAPFU0939F1XV').error).toContain('format');
    expect(validateGstin(`55AAPFU0939F1Z${gstinCheckCharacter('55AAPFU0939F1Z')}`).error).toContain('state code');
    expect(validateGstin('27AAPFU0939F1ZW').error).toContain('typing mistake');
  });

  it('warns, without rejecting, when the number belongs to another state', () => {
    expect(validateGstin('27AAPFU0939F1ZV', '27 - Maharashtra').warning).toBeUndefined();
    expect(validateGstin('27AAPFU0939F1ZV', '29 - Karnataka')).toMatchObject({ valid: true, warning: expect.stringContaining('Maharashtra') });
  });

  it('is only for businesses in India', () => {
    expect(usesGstin('INR', { country: 'India' })).toBe(true);
    expect(usesGstin('INR', { country: 'United States', state: 'California' })).toBe(false);
    expect(usesGstin('USD', { country: 'India' })).toBe(false);
  });
});

describe('countryForState', () => {
  it('puts an Indian state in India and leaves other places alone', () => {
    expect(countryForState('27 - Maharashtra', 'United States')).toBe('India');
    expect(countryForState('California', 'United States')).toBe('United States');
    expect(countryForState('Punjab', 'Pakistan')).toBe('Pakistan');
    expect(countryForState('', 'Germany')).toBe('Germany');
  });
});

describe('formatDocumentNumber', () => {
  const date = new Date('2026-12-23');
  const withPrefix = (prefix: string) => formatDocumentNumber({ ...DEFAULT_NUMBERING_RULES.invoice, prefix }, 1, date);

  it('writes the year once', () => {
    expect(withPrefix('WF')).toBe('WF-2026-00001');
    expect(withPrefix('WF-2026')).toBe('WF-2026-00001');
    expect(withPrefix('WF-2026-')).toBe('WF-2026-00001');
    expect(withPrefix('WF-2025')).toBe('WF-2026-00001');
    expect(withPrefix('2026')).toBe('2026-00001');
    expect(withPrefix('SHOP12026')).toBe('SHOP12026-2026-00001');
  });
});

describe('payment entries', () => {
  it('correct an out-of-date summary and status', () => {
    const doc = withRecordedAmounts(makeDoc(200000, { payments: [payment(100000), payment(26200)] }));
    expect(doc.summary).toMatchObject({ amountPaid: 126200, balanceDue: 73800, netAmountPaid: 126200 });
    expect(doc.status).toBe('partially_paid');
    expect(hasPayments(doc)).toBe(true);
    expect(hasPayments(makeDoc(100))).toBe(false);
  });

  it('keep three decimals for dinars', () => {
    const doc = withRecordedAmounts(makeDoc(10, { currency: 'KWD', payments: [payment(1.125)] }));
    expect(doc.summary.balanceDue).toBe(8.875);
  });

  it('keep an amount typed in as already paid when the first entry is added', () => {
    const doc = makeDoc(1000);
    doc.summary.amountPaid = 300;
    expect(addPaymentRecord(doc, payment(200)).map((p) => p.amount)).toEqual([300, 200]);
    expect(addPaymentRecord(makeDoc(1000), payment(200)).map((p) => p.amount)).toEqual([200]);
  });

  it('are found by reference, ignoring case and spaces', () => {
    const docs = [makeDoc(1), makeDoc(53100, { documentNumber: 'INV-2', payments: [payment(53100, 'h90')] })];
    expect(findPaymentWithReference(docs, ' H 90 ')?.documentNumber).toBe('INV-2');
    expect(findPaymentWithReference(docs, 'h91')).toBeNull();
    expect(findPaymentWithReference(docs, '')).toBeNull();
  });
});

describe('totalsByCurrency', () => {
  it('never adds different currencies together', () => {
    const totals = totalsByCurrency([makeDoc(207090), makeDoc(100, { currency: 'USD' }), makeDoc(10)], 'USD');
    expect(totals.map((t) => [t.currency, t.invoiced])).toEqual([['USD', 100], ['INR', 207100]]);
  });

  it('counts money received even when the invoice was cancelled, but not its amount due', () => {
    const [inr] = totalsByCurrency([makeDoc(500, { status: 'cancelled', payments: [payment(500)] })]);
    expect(inr).toMatchObject({ invoiced: 0, collected: 500, outstanding: 0 });
  });

  it('takes a credit note off the invoiced amount', () => {
    const [inr] = totalsByCurrency([makeDoc(500, { payments: [payment(500)] }), makeDoc(200, { type: 'credit_note' })]);
    expect(inr).toMatchObject({ invoiced: 300, collected: 500, outstanding: 0 });
  });
});

describe('getDocumentProblems', () => {
  it('stops a document with an empty quantity or a wrong GSTIN', () => {
    const doc = makeDoc(100);
    expect(getDocumentProblems(doc)).toEqual([]);
    expect(getDocumentProblems({ ...doc, items: [{ ...doc.items[0], quantity: 0 }] })).toEqual(['Item 1: enter a quantity.']);
    expect(getDocumentProblems({ ...doc, items: [] })).toEqual(['Add at least one item.']);
    expect(getDocumentProblems({ ...doc, sender: { name: 'Seller', taxId: 'ABC123' } })[0]).toContain('Your business');
    expect(getDocumentProblems({ ...doc, currency: 'USD', sender: { name: 'Seller', taxId: 'ABC123' } })).toEqual([]);
  });
});