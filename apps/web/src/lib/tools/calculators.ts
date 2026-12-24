export type GstCalcMode = 'exclusive' | 'inclusive';
export type GstSupplyType = 'intra' | 'inter';

export interface GstBreakdownInput {
  amount: number;
  gstRatePercent: number;
  mode: GstCalcMode;
  supplyType: GstSupplyType;
}

export interface GstBreakdownResult {
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
  totalAmount: number;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function computeGstBreakdown({
  amount,
  gstRatePercent,
  mode,
  supplyType,
}: GstBreakdownInput): GstBreakdownResult {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const safeRate = Math.max(0, Math.min(100, Number.isFinite(gstRatePercent) ? gstRatePercent : 0));

  let taxableValue = 0;
  let totalTax = 0;
  let totalAmount = 0;

  // CGST and SGST are each worked out at half the rate, so they are always the same amount.
  const parts = supplyType === 'intra' ? 2 : 1;
  const partOf = (exactTax: number) => round2(exactTax / parts);
  let partTax = 0;

  if (mode === 'exclusive') {
    taxableValue = round2(safeAmount);
    partTax = partOf((taxableValue * safeRate) / 100);
    totalTax = round2(partTax * parts);
    totalAmount = round2(taxableValue + totalTax);
  } else {
    totalAmount = round2(safeAmount);
    partTax = partOf((totalAmount * safeRate) / (100 + safeRate));
    totalTax = round2(partTax * parts);
    taxableValue = round2(totalAmount - totalTax);
  }

  return {
    taxableValue,
    cgstAmount: supplyType === 'intra' ? partTax : 0,
    sgstAmount: supplyType === 'intra' ? partTax : 0,
    igstAmount: supplyType === 'intra' ? 0 : partTax,
    totalTax,
    totalAmount,
  };
}

export interface InvoiceNumberFormatInput {
  prefix: string;
  separator: '-' | '/' | '';
  yearSegment: string;
  padding: number;
  startSeq: number;
  count?: number;
}

export function generateInvoiceNumberSeries({
  prefix,
  separator,
  yearSegment,
  padding,
  startSeq,
  count = 5,
}: InvoiceNumberFormatInput): string[] {
  const cleanPrefix = (prefix || 'INV').trim().replace(/\s+/g, '');
  const cleanYear = (yearSegment || '').trim().replace(/\s+/g, '');
  const digits = Math.max(1, Math.min(8, Math.floor(padding || 4)));
  const start = Math.max(1, Math.floor(startSeq || 1));
  const total = Math.max(1, Math.min(20, count));

  const out: string[] = [];
  for (let i = 0; i < total; i += 1) {
    const seq = String(start + i).padStart(digits, '0');
    const parts = [cleanPrefix, cleanYear, seq].filter(Boolean);
    out.push(parts.join(separator));
  }
  return out;
}
