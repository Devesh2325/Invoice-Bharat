import { Decimal } from 'decimal.js';
import { DocumentModel, PaymentRecord, computeEffectiveInvoiceStatus } from '../types/document';
import { formatCurrency, getCurrencyConfig } from '../types/currency';
import { validateEmail, validatePhone } from '../types/contact';
import { usesGstin, validateGstin } from '../types/india-gst';
import { allocateRounded, getRecordedAmounts } from './financial-engine';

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

export interface DocumentProblem {
  /** The field to fix, such as `client.email` or `items.0.quantity`. */
  field: string;
  message: string;
  /** Whose field it is, such as "Customer" or "Item 1", when the message alone doesn't say. */
  owner?: string;
  /** The field is empty. Shown only once someone tries to save, not while they are still typing. */
  missing?: boolean;
}

type CheckedDocument = Pick<DocumentModel, 'currency' | 'items' | 'sender' | 'client'> &
  Partial<
    Pick<
      DocumentModel,
      | 'type'
      | 'documentNumber'
      | 'documentDiscountType'
      | 'documentDiscountValue'
      | 'shippingFee'
      | 'extraCharges'
      | 'summary'
      | 'payments'
    >
  >;

function getDiscountError(type: string | undefined, value: unknown, discounted: Decimal): string | null {
  const amount = Number(value) || 0;
  if (amount < 0) return "Discount can't be negative.";
  if (type !== 'fixed') return amount > 100 ? "Discount can't be more than 100%." : null;
  return amount > 0 && discounted.lessThan(amount) ? "Discount can't be more than the amount it is taken off." : null;
}

/** Everything to fix before a document is saved, printed or sent, with the field each problem belongs to. */
export function findDocumentProblems(doc: CheckedDocument): DocumentProblem[] {
  const problems: DocumentProblem[] = [];
  const { sender, client } = doc;
  const items = doc.items || [];

  if (doc.documentNumber !== undefined && !doc.documentNumber.trim()) {
    problems.push({ field: 'documentNumber', message: 'Enter a document number.', missing: true });
  }
  if (!sender?.name?.trim()) {
    problems.push({ field: 'sender.name', message: 'Enter your business name.', missing: true });
  }
  // A receipt for a cash sale often has no customer name.
  if (!client?.name?.trim() && doc.type !== 'receipt') {
    problems.push({ field: 'client.name', message: 'Enter the customer name.', missing: true });
  }

  if (!items.length) problems.push({ field: 'items', message: 'Add at least one item.', missing: true });
  items.forEach((item, index) => {
    const add = (field: string, message: string, missing?: boolean) =>
      problems.push({ field: `items.${index}.${field}`, owner: `Item ${index + 1}`, message, missing });
    if (!item.description?.trim()) add('description', 'Enter a name.', true);
    if (!(Number(item.quantity) > 0)) add('quantity', 'Enter a quantity.', true);
    const gross = toDecimal(item.quantity).times(toDecimal(item.unitPrice));
    // Without a price there is nothing to compare with yet, and the missing price is its own problem.
    const discountError = getDiscountError(item.discountType, item.discountValue, gross.isZero() ? new Decimal(Infinity) : gross);
    if (discountError) add('discountValue', discountError);
  });
  if (items.length && !items.some((item) => Number(item.unitPrice) > 0)) {
    problems.push({ field: 'items.0.unitPrice', message: 'Enter a price for at least one item.', missing: true });
  }

  const parties = [
    { key: 'sender', owner: 'Your business', party: sender, address: sender?.address },
    { key: 'client', owner: 'Customer', party: client, address: client?.billingAddress },
  ];
  for (const { key, owner, party, address } of parties) {
    const errors = {
      taxId: usesGstin(doc.currency, address) ? validateGstin(party?.taxId).error : undefined,
      email: validateEmail(party?.email).error,
      phone: validatePhone(party?.phone).error,
    };
    for (const [field, error] of Object.entries(errors)) {
      if (error) problems.push({ field: `${key}.${field}`, owner, message: error });
    }
  }

  const itemsTotal = items.reduce((sum, item) => sum.plus(toDecimal(item.lineNet)), new Decimal(0));
  const discountError = getDiscountError(
    doc.documentDiscountType,
    doc.documentDiscountValue,
    itemsTotal.isZero() ? new Decimal(Infinity) : itemsTotal
  );
  if (discountError) problems.push({ field: 'documentDiscountValue', message: discountError });
  if (Number(doc.shippingFee) < 0) problems.push({ field: 'shippingFee', message: "Shipping can't be negative." });
  if (Number(doc.extraCharges) < 0) problems.push({ field: 'extraCharges', message: "Extra charges can't be negative." });

  // Recorded payments are checked when they're added, and a paid invoice can still be made smaller afterwards.
  if (doc.summary && !doc.payments?.length && Number(doc.summary.amountPaid) > Number(doc.summary.grandTotal)) {
    problems.push({ field: 'amountPaid', message: "Amount paid can't be more than the total." });
  }
  return problems;
}

/** The messages alone. An empty list means the document is ready. */
export function getDocumentProblems(doc: CheckedDocument): string[] {
  return findDocumentProblems(doc).map(({ owner, message }) => (owner ? `${owner}: ${message}` : message));
}

/** Says why a payment can't be recorded: it isn't an amount, or it's more than is still owed. Null when it's fine. */
export function getPaymentAmountError(
  doc: Pick<DocumentModel, 'currency' | 'decimalPrecision' | 'summary'>,
  amount: number
): string | null {
  if (!(amount > 0)) return 'Enter an amount more than zero.';
  const balance = Number(doc.summary?.balanceDue) || 0;
  if (!toDecimal(amount).toDecimalPlaces(getDocumentPrecision(doc)).greaterThan(balance)) return null;
  return balance > 0
    ? `The balance is ${formatCurrency(balance, doc.currency)}. Enter that amount or less.`
    : 'Nothing is left to pay on this document.';
}

/** Another document of the same type that already uses this document's number. */
export function findDuplicateNumber<T extends Pick<DocumentModel, 'id' | 'type' | 'documentNumber'>>(
  doc: Pick<DocumentModel, 'id' | 'type' | 'documentNumber'>,
  others: T[]
): T | undefined {
  const clean = (value?: string) => (value || '').trim().toLowerCase();
  const wanted = clean(doc.documentNumber);
  if (!wanted) return undefined;
  return others.find((other) => other.id !== doc.id && other.type === doc.type && clean(other.documentNumber) === wanted);
}

/**
 * The taxable value, tax and total to print for each line, after its share of the document discount, so
 * the rows add up to the summary. Documents saved before lines carried that share get it worked out here
 * from their saved totals, which stay exactly as they were issued.
 */
export function getLineAmounts(
  doc: Pick<DocumentModel, 'currency' | 'decimalPrecision' | 'items' | 'summary'>
): { taxable: number; tax: number; total: number }[] {
  const { summary } = doc;
  const items = doc.items || [];
  const saved = items.map((item) => ({
    taxable: Number(item.lineTaxable ?? item.lineNet) || 0,
    tax: Number(item.taxAmount) || 0,
    total: Number(item.lineTotal) || 0,
  }));
  const lineSum = saved.reduce((sum, line) => sum.plus(line.taxable), new Decimal(0));
  const hasShare = items.every((item) => item.lineTaxable !== undefined);
  if (hasShare || !summary?.taxBreakdown || lineSum.isZero() || lineSum.equals(toDecimal(summary.taxableSubtotal))) {
    return saved;
  }

  const dp = getDocumentPrecision(doc);
  const share = toDecimal(summary.taxableSubtotal).dividedBy(lineSum);
  const taxable = allocateRounded(saved.map((line) => share.times(line.taxable)), toDecimal(summary.taxableSubtotal), dp);
  const tax = saved.map(() => new Decimal(0));
  for (const bucket of summary.taxBreakdown) {
    const indexes = items.flatMap((item, index) => (Number(item.taxRate) === Number(bucket.rate) ? [index] : []));
    const parts = allocateRounded(
      indexes.map((index) => taxable[index].times(bucket.rate).dividedBy(100)),
      toDecimal(bucket.taxAmount),
      dp
    );
    indexes.forEach((index, position) => {
      tax[index] = parts[position];
    });
  }
  return saved.map((_, index) => ({
    taxable: taxable[index].toNumber(),
    tax: tax[index].toNumber(),
    total: taxable[index].plus(tax[index]).toNumber(),
  }));
}
