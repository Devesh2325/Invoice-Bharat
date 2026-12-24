import { Decimal } from 'decimal.js';
import {
  DocumentLineItemInput,
  CalculatedLineItem,
  DocumentCalculatedSummary,
  TaxBreakdownItem,
  DiscountType,
  RoundingMode,
} from '../types/document';
import { getCurrencyConfig } from '../types/currency';

// Configure Decimal for deterministic financial accuracy
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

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

export function getDecimalRoundingMode(mode?: RoundingMode): Decimal.Rounding {
  switch (mode) {
    case 'half_even':
      return Decimal.ROUND_HALF_EVEN;
    case 'up':
      return Decimal.ROUND_CEIL;
    case 'down':
      return Decimal.ROUND_FLOOR;
    case 'nearest_integer':
    case 'half_up':
    default:
      return Decimal.ROUND_HALF_UP;
  }
}

/**
 * Deterministically rounds a Decimal to the currency's decimal precision.
 */
export function roundToCurrency(
  val: Decimal,
  decimalPlaces: number,
  roundingMode: Decimal.Rounding = Decimal.ROUND_HALF_UP
): Decimal {
  return val.toDecimalPlaces(decimalPlaces, roundingMode);
}

/**
 * Rounds each amount so that together they come to exactly `target`. Rounding lines one by one can
 * leave them a few paise away from the total, so the lines that were rounded furthest take the difference.
 */
export function allocateRounded(
  exact: Decimal[],
  target: Decimal,
  decimalPlaces: number,
  roundingMode: Decimal.Rounding = Decimal.ROUND_HALF_UP
): Decimal[] {
  const rounded = exact.map((value) => roundToCurrency(value, decimalPlaces, roundingMode));
  // An empty line stays at zero.
  const adjustable = exact.flatMap((value, index) => (value.isZero() ? [] : [index]));
  if (adjustable.length === 0) return rounded;
  const unit = new Decimal(10).pow(-decimalPlaces);
  const difference = target.minus(rounded.reduce((sum, value) => sum.plus(value), new Decimal(0)));
  const step = difference.isNegative() ? unit.negated() : unit;
  const drift = (index: number) => exact[index].minus(rounded[index]).times(step);
  for (let steps = difference.dividedBy(step).round().toNumber(); steps > 0; steps--) {
    const furthest = adjustable.reduce((best, index) => (drift(index).greaterThan(drift(best)) ? index : best));
    rounded[furthest] = rounded[furthest].plus(step);
  }
  return rounded;
}

/**
 * What has been paid and refunded on a saved document. The payment and refund entries decide it.
 * The summary only counts when there are no entries, such as an amount typed in as already paid.
 */
export function getRecordedAmounts(doc: {
  summary?: { amountPaid?: number; refundedAmount?: number };
  payments?: { amount: number }[];
  refunds?: { amount: number }[];
}): { amountPaid: number; refundedAmount: number } {
  const total = (records: { amount: number }[] | undefined, savedTotal?: number) =>
    Array.isArray(records) && records.length > 0
      ? records.reduce((sum, record) => sum.plus(Number(record?.amount) || 0), new Decimal(0)).toNumber()
      : Number(savedTotal) || 0;
  return {
    amountPaid: total(doc.payments, doc.summary?.amountPaid),
    refundedAmount: total(doc.refunds, doc.summary?.refundedAmount),
  };
}

export function calculateDocument(input: CalculationInput): CalculationResult {
  const currency = input.currency || 'INR';
  const currencyConfig = getCurrencyConfig(currency);
  const dp =
    input.decimalPrecision !== undefined && input.decimalPrecision >= 0
      ? input.decimalPrecision
      : currencyConfig.decimalPlaces;

  const roundingModeEnum = getDecimalRoundingMode(input.roundingMode);

  const sState = (input.senderState || '').trim().toLowerCase();
  const cState = (input.clientState || '').trim().toLowerCase();
  const isIndiaCurrency = (currency || 'INR').toUpperCase() === 'INR';
  const isInterState = isIndiaCurrency && Boolean(sState && cState && sState !== cState);
  const gstSupplyType: 'intra' | 'inter' = isInterState ? 'inter' : 'intra';
  const splitsGst = isIndiaCurrency && !isInterState;

  let totalGross = new Decimal(0);
  let totalLineDiscounts = new Decimal(0);
  let rawTaxableSubtotal = new Decimal(0);

  const calculatedItems: CalculatedLineItem[] = [];
  const exactNets: Decimal[] = [];
  const taxBuckets = new Map<
    number,
    { taxable: Decimal; pricesTotal: Decimal; lineIndexes: number[]; allInclusive: boolean }
  >();

  // Step 1: Process each line item
  for (let i = 0; i < input.items.length; i++) {
    const raw = input.items[i];
    const qty = new Decimal(Math.max(0, raw.quantity || 0));
    const unitPrice = new Decimal(Math.max(0, raw.unitPrice || 0));
    const gross = qty.times(unitPrice);

    // Line Discount
    let lineDisc = new Decimal(0);
    const discVal = new Decimal(Math.max(0, raw.discountValue || 0));
    if (raw.discountType === 'percentage') {
      const pct = discVal.dividedBy(100);
      lineDisc = gross.times(pct);
    } else if (raw.discountType === 'fixed') {
      lineDisc = Decimal.min(gross, discVal);
    }
    lineDisc = Decimal.min(gross, lineDisc);

    const netBeforeTax = gross.minus(lineDisc);

    // Tax calculation
    const taxRate = new Decimal(Math.max(0, raw.taxRate || 0));
    const lineNet = raw.taxInclusive ? netBeforeTax.dividedBy(taxRate.dividedBy(100).plus(1)) : netBeforeTax;
    exactNets.push(lineNet);

    totalGross = totalGross.plus(gross);
    totalLineDiscounts = totalLineDiscounts.plus(lineDisc);
    rawTaxableSubtotal = rawTaxableSubtotal.plus(lineNet);

    // Record into tax bucket
    const rateKey = taxRate.toNumber();
    if (rateKey > 0) {
      const existing = taxBuckets.get(rateKey) || {
        taxable: new Decimal(0),
        pricesTotal: new Decimal(0),
        lineIndexes: [],
        allInclusive: true,
      };
      existing.taxable = existing.taxable.plus(lineNet);
      existing.pricesTotal = existing.pricesTotal.plus(netBeforeTax);
      existing.lineIndexes.push(i);
      existing.allInclusive = existing.allInclusive && Boolean(raw.taxInclusive);
      taxBuckets.set(rateKey, existing);
    }

    calculatedItems.push({
      ...raw,
      id: raw.id || `item_${i + 1}`,
      quantity: qty.toNumber(),
      // Kept exact. Saved items are calculated again later, and a rounded price would change the total.
      unitPrice: unitPrice.toNumber(),
      lineGross: roundToCurrency(gross, dp, roundingModeEnum).toNumber(),
      lineDiscount: roundToCurrency(lineDisc, dp, roundingModeEnum).toNumber(),
      lineNet: roundToCurrency(lineNet, dp, roundingModeEnum).toNumber(),
      cgstRate: splitsGst ? rateKey / 2 : 0,
      sgstRate: splitsGst ? rateKey / 2 : 0,
      igstRate: isInterState ? rateKey : 0,
      // Filled in below, once the document discount is known.
      lineTaxable: 0,
      taxAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      lineTotal: 0,
    });
  }

  // Step 2: Document-Level Discount
  let docDiscount = new Decimal(0);
  const docDiscVal = new Decimal(Math.max(0, input.documentDiscountValue || 0));
  if (input.documentDiscountType === 'percentage') {
    docDiscount = rawTaxableSubtotal.times(docDiscVal.dividedBy(100));
  } else if (input.documentDiscountType === 'fixed') {
    docDiscount = Decimal.min(rawTaxableSubtotal, docDiscVal);
  }
  docDiscount = Decimal.min(rawTaxableSubtotal, docDiscount);

  // Proportional taxable reduction across tax buckets
  let totalTax = new Decimal(0);
  let cgstTotal = new Decimal(0);
  let sgstTotal = new Decimal(0);
  let igstTotal = new Decimal(0);
  const taxBreakdown: TaxBreakdownItem[] = [];

  const discountRatio = rawTaxableSubtotal.greaterThan(0)
    ? docDiscount.dividedBy(rawTaxableSubtotal)
    : new Decimal(0);

  const discountedShare = new Decimal(1).minus(discountRatio);
  const lineTaxes: Decimal[] = exactNets.map(() => new Decimal(0));
  // How far the taxable value moves so that a price including tax still comes to that price.
  let inclusiveAdjustment = new Decimal(0);

  taxBuckets.forEach((bucket, rate) => {
    const adjustedTaxable = bucket.taxable.times(discountedShare);
    // CGST and SGST are each worked out at half the rate, so they are always the same amount.
    const parts = splitsGst ? 2 : 1;
    const partRate = new Decimal(rate).dividedBy(100 * parts);
    const partTax = roundToCurrency(adjustedTaxable.times(partRate), dp, roundingModeEnum);
    const adjustedTax = partTax.times(parts);
    totalTax = totalTax.plus(adjustedTax);

    let bucketTaxable = roundToCurrency(adjustedTaxable, dp, roundingModeEnum);
    if (bucket.allInclusive) {
      const pricesTotal = roundToCurrency(bucket.pricesTotal.times(discountedShare), dp, roundingModeEnum);
      const fromTotal = pricesTotal.minus(adjustedTax);
      inclusiveAdjustment = inclusiveAdjustment.plus(fromTotal.minus(bucketTaxable));
      bucketTaxable = fromTotal;
    }

    const lineParts = allocateRounded(
      bucket.lineIndexes.map((index) => exactNets[index].times(discountedShare).times(partRate)),
      partTax,
      dp,
      roundingModeEnum
    );
    bucket.lineIndexes.forEach((lineIndex, position) => {
      const part = lineParts[position].toNumber();
      const item = calculatedItems[lineIndex];
      lineTaxes[lineIndex] = lineParts[position].times(parts);
      item.taxAmount = lineTaxes[lineIndex].toNumber();
      if (splitsGst) {
        item.cgstAmount = part;
        item.sgstAmount = part;
      } else if (isInterState) {
        item.igstAmount = part;
      }
    });

    if (splitsGst) {
      cgstTotal = cgstTotal.plus(partTax);
      sgstTotal = sgstTotal.plus(partTax);
    } else if (isInterState) {
      igstTotal = igstTotal.plus(adjustedTax);
    }

    taxBreakdown.push({
      rate,
      taxableAmount: bucketTaxable.toNumber(),
      taxAmount: adjustedTax.toNumber(),
      cgstRate: splitsGst ? rate / 2 : 0,
      cgstAmount: splitsGst ? partTax.toNumber() : 0,
      sgstRate: splitsGst ? rate / 2 : 0,
      sgstAmount: splitsGst ? partTax.toNumber() : 0,
      igstRate: isInterState ? rate : 0,
      igstAmount: isInterState ? adjustedTax.toNumber() : 0,
    });
  });

  const roundedSubtotal = roundToCurrency(totalGross, dp, roundingModeEnum);
  const roundedDiscount = roundToCurrency(totalLineDiscounts.plus(docDiscount), dp, roundingModeEnum);
  const roundedTaxableSubtotal = roundToCurrency(
    Decimal.max(0, rawTaxableSubtotal.minus(docDiscount)),
    dp,
    roundingModeEnum
  ).plus(inclusiveAdjustment);

  // Each line carries its share of the document discount, so the rows add up to the totals.
  allocateRounded(exactNets.map((net) => net.times(discountedShare)), roundedTaxableSubtotal, dp, roundingModeEnum).forEach(
    (taxable, index) => {
      calculatedItems[index].lineTaxable = taxable.toNumber();
      calculatedItems[index].lineTotal = taxable.plus(lineTaxes[index]).toNumber();
    }
  );

  const roundedTotalTax = roundToCurrency(totalTax, dp, roundingModeEnum);
  const roundedShipping = roundToCurrency(new Decimal(Math.max(0, input.shippingFee || 0)), dp, roundingModeEnum);
  const roundedExtra = roundToCurrency(new Decimal(Math.max(0, input.extraCharges || 0)), dp, roundingModeEnum);

  // Exact total before round-off adjustment (derived from rounded components to prevent double-rounding)
  const totalBeforeRoundOff = roundedTaxableSubtotal
    .plus(roundedTotalTax)
    .plus(roundedShipping)
    .plus(roundedExtra);

  // Round-Off calculation (when enabled, rounds final payable to whole currency unit using configured mode)
  let grandTotal = totalBeforeRoundOff;
  let roundOffAmount = new Decimal(0);

  if (input.enableRoundOff) {
    const targetRounded = totalBeforeRoundOff.toDecimalPlaces(0, roundingModeEnum);
    roundOffAmount = roundToCurrency(targetRounded.minus(totalBeforeRoundOff), dp, roundingModeEnum);
    grandTotal = targetRounded;
  }

  const paid = roundToCurrency(new Decimal(Math.max(0, input.amountPaid || 0)), dp, roundingModeEnum);
  const refunded = roundToCurrency(
    new Decimal(Math.max(0, input.refundedAmount || 0)),
    dp,
    roundingModeEnum
  );
  const netPaid = Decimal.max(0, paid.minus(refunded));
  const balanceDue = Decimal.max(0, grandTotal.minus(paid));

  const summary: DocumentCalculatedSummary = {
    subtotal: roundedSubtotal.toNumber(),
    discountTotal: roundedDiscount.toNumber(),
    taxableSubtotal: roundedTaxableSubtotal.toNumber(),
    totalTax: roundedTotalTax.toNumber(),
    gstSupplyType,
    cgstTotal: roundToCurrency(cgstTotal, dp, roundingModeEnum).toNumber(),
    sgstTotal: roundToCurrency(sgstTotal, dp, roundingModeEnum).toNumber(),
    igstTotal: roundToCurrency(igstTotal, dp, roundingModeEnum).toNumber(),
    taxBreakdown,
    shippingFee: roundedShipping.toNumber(),
    extraCharges: roundedExtra.toNumber(),
    totalBeforeRoundOff: totalBeforeRoundOff.toNumber(),
    roundOffAmount: roundOffAmount.toNumber(),
    grandTotal: grandTotal.toNumber(),
    amountPaid: paid.toNumber(),
    refundedAmount: refunded.toNumber(),
    netAmountPaid: netPaid.toNumber(),
    balanceDue: balanceDue.toNumber(),
  };

  return {
    items: calculatedItems,
    summary,
  };
}
