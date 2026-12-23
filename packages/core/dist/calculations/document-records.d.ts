import { DocumentModel, PaymentRecord } from '../types/document';
/** Decimal places for amounts on this document. */
export declare function getDocumentPrecision(doc: Pick<DocumentModel, 'currency' | 'decimalPrecision'>): number;
/**
 * Makes the paid, refunded and balance figures, and the status, agree with the payment entries.
 * Every page reads the summary, so an out-of-date one showed nothing collected on a paid invoice.
 */
export declare function withRecordedAmounts<T extends DocumentModel>(doc: T): T;
/**
 * The payment entries with one more added. An amount typed in as already paid has no entry of its
 * own, so it becomes one here. Otherwise the first real entry would replace it.
 */
export declare function addPaymentRecord(doc: Pick<DocumentModel, 'id' | 'issueDate' | 'createdAt' | 'payments'> & {
    summary?: {
        amountPaid?: number;
    };
}, payment: PaymentRecord): PaymentRecord[];
/** Finds a payment already recorded with this reference, on any of the documents. */
export declare function findPaymentWithReference(docs: Pick<DocumentModel, 'documentNumber' | 'currency' | 'payments'>[], reference?: string): {
    documentNumber: string;
    currency: string;
    payment: PaymentRecord;
} | null;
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
/**
 * Money totals with one row per currency, because amounts in different currencies can't be added.
 * Drafts and cancelled documents aren't sales, but money received on them still counts as collected.
 * A credit note takes its amount back off what was invoiced.
 */
export declare function totalsByCurrency(docs: DocumentModel[], fallbackCurrency?: string): CurrencyTotals[];
/** Whether money has been received on a document, which means it must be kept for the records. */
export declare function hasPayments(doc: Pick<DocumentModel, 'summary' | 'payments' | 'refunds'>): boolean;
/** Problems that would make a printed or downloaded document wrong. An empty list means it's ready. */
export declare function getDocumentProblems(doc: Pick<DocumentModel, 'currency' | 'items' | 'sender' | 'client'>): string[];
