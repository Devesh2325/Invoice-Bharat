import { describe, expect, it } from 'vitest';
import { DocumentModel, PaymentRecord } from '../src/types/document';
import { countryForState, getTaxIdLabel, gstinCheckCharacter, usesGstin, validateGstin } from '../src/types/india-gst';
import { getGstNumberWarning } from '../src/numbering';
import { dueDateForTerms, termsForDueDate } from '../src/calculations/payment-terms';
import {
  addPaymentRecord,
  findDocumentProblems,
  findDuplicateNumber,
  findPaymentWithReference,
  getDocumentProblems,
  getLineAmounts,
  getPaymentAmountError,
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
    expect(getDocumentProblems({ ...doc, items: [{ ...doc.items[0], quantity: 0 }] })).toEqual(['Item 1: Enter a quantity.']);
    expect(getDocumentProblems({ ...doc, items: [] })).toEqual(['Add at least one item.']);
    expect(getDocumentProblems({ ...doc, sender: { name: 'Seller', taxId: 'ABC123' } })[0]).toContain('Your business');
    expect(getDocumentProblems({ ...doc, currency: 'USD', sender: { name: 'Seller', taxId: 'ABC123' } })).toEqual([]);
  });

  const fields = (patch: Partial<DocumentModel>) => findDocumentProblems({ ...makeDoc(100), ...patch }).map((problem) => problem.field);
  const buyer = (patch: object) => ({ client: { id: 'c', type: 'customer' as const, name: 'Buyer', ...patch } });

  it('names every empty field on a blank invoice', () => {
    const item = { ...makeDoc(100).items[0], description: '', unitPrice: 0 };
    const problems = findDocumentProblems({ ...makeDoc(100), sender: { name: '' }, ...buyer({ name: ' ' }), items: [item] });
    expect(problems.map((problem) => problem.field)).toEqual(['sender.name', 'client.name', 'items.0.description', 'items.0.unitPrice']);
    expect(problems.every((problem) => problem.missing)).toBe(true);
    expect(fields({ type: 'receipt', ...buyer({ name: '' }) })).toEqual([]);
  });

  it('finds a wrong GSTIN, email and phone number', () => {
    expect(fields(buyer({ taxId: 'INVALID123', email: 'not-an-email', phone: 'abcxyz' }))).toEqual(['client.taxId', 'client.email', 'client.phone']);
    expect(fields(buyer({ email: 'a.b+c@shop.co.in; accounts@shop.co.in', phone: '+91 (022) 2345-6789 ext 12' }))).toEqual([]);
  });

  it('refuses negative charges, a discount over 100% and paying more than the total', () => {
    expect(fields({ shippingFee: -50, extraCharges: -1 })).toEqual(['shippingFee', 'extraCharges']);
    expect(fields({ documentDiscountType: 'percentage', documentDiscountValue: 150 })).toEqual(['documentDiscountValue']);
    expect(fields({ documentDiscountType: 'fixed', documentDiscountValue: 150 })).toEqual(['documentDiscountValue']);
    expect(fields({ documentDiscountType: 'fixed', documentDiscountValue: 100 })).toEqual([]);
    expect(fields({ items: [{ ...makeDoc(100).items[0], discountType: 'fixed', discountValue: 101 }] })).toContain('items.0.discountValue');
    expect(fields({ items: [{ ...makeDoc(100).items[0], discountType: 'percentage', discountValue: 101 }] })).toEqual(['items.0.discountValue']);
    expect(fields({ summary: { ...makeDoc(100).summary, amountPaid: 101 } })).toEqual(['amountPaid']);
  });
});

describe('getPaymentAmountError', () => {
  it('allows up to the balance and no more', () => {
    const doc = makeDoc(319);
    expect(getPaymentAmountError(doc, 319)).toBeNull();
    expect(getPaymentAmountError(doc, 99999)).toContain('₹319.00');
    expect(getPaymentAmountError(doc, 0)).toContain('more than zero');
    expect(getPaymentAmountError(withRecordedAmounts({ ...doc, payments: [payment(319)] }), 1)).toContain('Nothing is left');
  });
});

describe('findDuplicateNumber', () => {
  it('matches another document of the same type, ignoring case and spaces', () => {
    const saved = [makeDoc(1, { id: 'a', documentNumber: 'INV-1' }), makeDoc(1, { id: 'b', type: 'estimate', documentNumber: 'INV-2' })];
    expect(findDuplicateNumber(makeDoc(1, { id: 'new', documentNumber: ' inv-1 ' }), saved)?.id).toBe('a');
    expect(findDuplicateNumber(makeDoc(1, { id: 'a', documentNumber: 'INV-1' }), saved)).toBeUndefined();
    expect(findDuplicateNumber(makeDoc(1, { id: 'new', documentNumber: 'INV-2' }), saved)).toBeUndefined();
  });
});

describe('getLineAmounts', () => {
  it('works out the discounted lines of an older document from its saved totals', () => {
    const { items, summary } = calculateDocument({
      currency: 'INR',
      items: [
        { description: 'A', quantity: 3, unitPrice: 100, taxRate: 18 },
        { description: 'B', quantity: 1, unitPrice: 33.33, taxRate: 5 },
      ],
      documentDiscountType: 'percentage',
      documentDiscountValue: 10,
    });
    const older = items.map((item) => ({ ...item, lineTaxable: undefined, taxAmount: 54, lineTotal: 354 }));
    expect(getLineAmounts({ currency: 'INR', items: older, summary })).toEqual(
      items.map((item) => ({ taxable: item.lineTaxable, tax: item.taxAmount, total: item.lineTotal }))
    );
  });

  it('leaves an older document without a discount as it was issued', () => {
    const doc = makeDoc(100);
    const items = [{ ...doc.items[0], lineTaxable: undefined, lineNet: 100, taxAmount: 17.99, lineTotal: 117.99 }];
    expect(getLineAmounts({ ...doc, items })).toEqual([{ taxable: 100, tax: 17.99, total: 117.99 }]);
  });
});

describe('getGstNumberWarning', () => {
  it('names what GST does not accept', () => {
    expect(getGstNumberWarning('INV/26-27/0001')).toBeNull();
    expect(getGstNumberWarning('')).toBeNull();
    expect(getGstNumberWarning('INV #&2026/000000000001')).toContain('only letters');
    expect(getGstNumberWarning('ACME/26-27/100000')).toContain('17');
  });
});

describe('payment terms and due date', () => {
  it('turns terms into a due date', () => {
    expect(dueDateForTerms('Net 60 Days', '2026-12-24')).toBe('2027-02-22');
    expect(dueDateForTerms('net 15', '2026-12-24')).toBe('2027-01-08');
    expect(dueDateForTerms('Within 7 days', '2026-12-24')).toBe('2026-12-31');
    expect(dueDateForTerms('Due on receipt', '2026-12-24')).toBe('2026-12-24');
  });

  it('leaves the due date alone when the terms are not a number of days', () => {
    for (const terms of ['', '50% advance, balance on delivery', '2/10 Net 30', '30', 'Net']) {
      expect(dueDateForTerms(terms, '2026-12-24')).toBeNull();
    }
  });

  it('turns a chosen due date back into terms', () => {
    expect(termsForDueDate('2026-12-24', '2027-01-23')).toBe('Net 30 Days');
    expect(termsForDueDate('2026-12-24', '2026-12-25')).toBe('Net 1 Day');
    expect(termsForDueDate('2026-12-24', '2026-12-24')).toBe('Due on receipt');
    expect(termsForDueDate('2026-12-24', '2026-12-01')).toBeNull();
    expect(termsForDueDate('2026-12-24', '')).toBeNull();
  });
});

describe('getTaxIdLabel', () => {
  it('follows the country, not the length of the number', () => {
    expect(getTaxIdLabel('INR', { country: 'India' })).toBe('GSTIN');
    expect(getTaxIdLabel('INR', {})).toBe('GSTIN');
    expect(getTaxIdLabel('INR', { country: 'United States', state: 'California' })).toBe('Tax ID');
    expect(getTaxIdLabel('JPY', { country: 'Japan' })).toBe('Invoice Reg. No.');
    expect(getTaxIdLabel('USD', { country: 'India' })).toBe('GSTIN');
  });
});