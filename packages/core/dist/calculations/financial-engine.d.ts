import { Decimal } from 'decimal.js';
import { DocumentLineItemInput, CalculatedLineItem, DocumentCalculatedSummary, DiscountType, RoundingMode } from '../types/document';
export interface CalculationInput {
    currency?: string;
    senderState?: string;
    clientState?: string;
    items: DocumentLineItemInput[];
    documentDiscountType?: DiscountType;
    documentDiscountValue?: number;
    shippingFee?: number;
    extraCharges?: number;
    amountPaid?: number;
    refundedAmount?: number;
    enableRoundOff?: boolean;
    roundingMode?: RoundingMode;
    decimalPrecision?: number;
}
export interface CalculationResult {
    items: CalculatedLineItem[];
    summary: DocumentCalculatedSummary;
}
export declare function getDecimalRoundingMode(mode?: RoundingMode): Decimal.Rounding;
/**
 * Deterministically rounds a Decimal to the currency's decimal precision.
 */
export declare function roundToCurrency(val: Decimal, decimalPlaces: number, roundingMode?: Decimal.Rounding): Decimal;
/**
 * What has been paid and refunded on a saved document, for calculating it again. Payments are kept
 * in the summary and as separate records, and the records fill in when the summary has nothing.
 */
export declare function getRecordedAmounts(doc: {
    summary?: {
        amountPaid?: number;
        refundedAmount?: number;
    };
    payments?: {
        amount: number;
    }[];
    refunds?: {
        amount: number;
    }[];
}): {
    amountPaid: number;
    refundedAmount: number;
};
export declare function calculateDocument(input: CalculationInput): CalculationResult;
