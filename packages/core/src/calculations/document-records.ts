import { Decimal } from 'decimal.js';
import { DocumentModel, PaymentRecord, computeEffectiveInvoiceStatus } from '../types/document';
import { getCurrencyConfig } from '../types/currency';
import { usesGstin, validateGstin } from '../types/india-gst';
import { getRecordedAmounts } from './financial-engine';

const toDecimal = (value: unknown) => new Decimal(Number(value) || 0);

/** Decimal places for amounts on this document. */
export function getDocumentPrecision(doc: Pick<DocumentModel, 'currency' | 'decimalPrecision'>): number {
  return doc.decimalPrecision !== undefined && doc.decimalPrecision >= 0
    ? doc.decimalPrecision
    : getCurrencyConfig(doc.currency || 'INR').decimalPlaces;
}

/**
 * Makes the paid, refunded and balance figures, and the status, agree with the payment entries.
 * Every page reads the summary, so an out-of-date one showed nothing collected on a paid invoice.
 */
export function withRecordedAmounts<T extends DocumentModel>(doc: T): T {
  if (!doc.summary) return doc;
  const dp = getDocumentPrecision(doc);
  const recorded = getRecordedAmounts(doc);
  const paid = toDecimal(recorded.amountPaid).toDecimalPlaces(dp);
  const refunded = toDecimal(recorded.refundedAmount).toDecimalPlaces(dp);
  const summary = {
    ...doc.summary,
    amountPaid: paid.toNumber(),
    refundedAmount: refunded.toNumber(),
    netAmountPaid: Decimal.max(0, paid.minus(refunded)).toNumber(),
    balanceDue: Decimal.max(0, toDecimal(doc.summary.grandTotal).minus(paid)).toDecimalPlaces(dp).toNumber(),
  };
  return { ...doc, summary, status: computeEffectiveInvoiceStatus({ ...doc, summary }) };
}

/**
 * The payment entries with one more added. An amount typed in as already paid has no entry of its
 * own, so it becomes one here. Otherwise the first real entry would replace it.
 */
export function addPaymentRecord(
  doc: Pick<DocumentModel, 'id' | 'issueDate' | 'createdAt' | 'payments'> & { summary?: { amountPaid?: number } },
  payment: PaymentRecord
): PaymentRecord[] {
  const existing = doc.payments || [];
  const alreadyPaid = Number(doc.summary?.amountPaid) || 0;
  if (existing.length > 0 || alreadyPaid <= 0) return [...existing, payment];
  return [
    {
      id: `pay_earlier_${doc.id}`,
      documentId: doc.id,
      amount: alreadyPaid,
      paymentDate: doc.issueDate,
      paymentMethod: 'other',
      notes: 'Amount already paid',
      createdAt: doc.createdAt,
    },
    payment,
  ];
}

/** Finds a payment already recorded with this reference, on any of the documents. */
export function findPaymentWithReference(
  docs: Pick<DocumentModel, 'documentNumber' | 'currency' | 'payments'>[],
  reference?: string
): { documentNumber: string; currency: string; payment: PaymentRecord } | null {
  const clean = (value?: string) => (value || '').replace(/\s+/g, '').toLowerCase();
  const wanted = clean(reference);
  if (!wanted) return null;
  for (const doc of docs) {
    const payment = (doc.payments || []).find((p) => clean(p.reference) === wanted);
    if (payment) return { documentNumber: doc.documentNumber, currency: doc.currency, payment };
  }
  return null;
}

export interface CurrencyTotals {
  currency: string;
  invoiced: number;
  taxable: number;
  tax: number;
  roundOff: number;
  collected: number;
  refunded: number;
  netCollected: number;
  outstanding: number;
  overdue: number;
}

type TotalKey = Exclude<keyof CurrencyTotals, 'currency'>;
const TOTAL_KEYS: TotalKey[] = [
  'invoiced', 'taxable', 'tax', 'roundOff', 'collected', 'refunded', 'netCollected', 'outstanding', 'overdue',
];

/**
 * Money totals with one row per currency, because amounts in different currencies can't be added.
 * Drafts and cancelled documents aren't sales, but money received on them still counts as collected.
 * A credit note takes its amount back off what was invoiced.
 */
export function totalsByCurrency(docs: DocumentModel[], fallbackCurrency = 'INR'): CurrencyTotals[] {
  const rows = new Map<string, Record<TotalKey, Decimal>>();

  for (const doc of docs) {
    const currency = (doc.currency || fallbackCurrency).toUpperCase();
    let row = rows.get(currency);
    if (!row) {
      row = Object.fromEntries(TOTAL_KEYS.map((key) => [key, new Decimal(0)])) as Record<TotalKey, Decimal>;
      rows.set(currency, row);
    }
    const add = (key: TotalKey, value: unknown) => {
      row![key] = row![key].plus(toDecimal(value));
    };

    const { summary, status } = withRecordedAmounts(doc);
    if (!summary) continue;
    add('collected', summary.amountPaid);
    add('refunded', summary.refundedAmount);
    add('netCollected', summary.netAmountPaid);

    if (status === 'draft' || status === 'cancelled') continue;
    const sign = doc.type === 'credit_note' ? -1 : 1;
    add('invoiced', sign * Number(summary.grandTotal || 0));
    add('taxable', sign * Number(summary.taxableSubtotal || 0));
    add('tax', sign * Number(summary.totalTax || 0));
    add('roundOff', sign * Number(summary.roundOffAmount || 0));
    if (sign < 0) continue;
    add('outstanding', summary.balanceDue);
    if (status === 'overdue') add('overdue', summary.balanceDue);
  }

  const preferred = fallbackCurrency.toUpperCase();
  return Array.from(rows, ([currency, row]) => {
    const dp = getCurrencyConfig(currency).decimalPlaces;
    const amounts = Object.fromEntries(TOTAL_KEYS.map((key) => [key, row[key].toDecimalPlaces(dp).toNumber()]));
    return { currency, ...amounts } as CurrencyTotals;
  }).sort((a, b) =>
    a.currency === preferred ? -1 : b.currency === preferred ? 1 : a.currency.localeCompare(b.currency)
  );
}

/** Whether money has been received on a document, which means it must be kept for the records. */
export function hasPayments(doc: Pick<DocumentModel, 'summary' | 'payments' | 'refunds'>): boolean {
  return getRecordedAmounts(doc).amountPaid > 0;
}

/** Problems that would make a printed or downloaded document wrong. An empty list means it's ready. */
export function getDocumentProblems(doc: Pick<DocumentModel, 'currency' | 'items' | 'sender' | 'client'>): string[] {
  const problems: string[] = [];
  if (!doc.items?.length) problems.push('Add at least one item.');
  (doc.items || []).forEach((item, index) => {
    if (!(Number(item.quantity) > 0)) problems.push(`Item ${index + 1}: enter a quantity.`);
  });

  const { sender, client } = doc;
  if (usesGstin(doc.currency, sender?.address)) {
    const { error } = validateGstin(sender?.taxId);
    if (error) problems.push(`Your business: ${error}`);
  }
  if (usesGstin(doc.currency, client?.billingAddress)) {
    const { error } = validateGstin(client?.taxId);
    if (error) problems.push(`Customer: ${error}`);
  }
  return problems;
}
