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

  if (mode === 'exclusive') {
    taxableValue = round2(safeAmount);
    totalTax = round2((taxableValue * safeRate) / 100);
    totalAmount = round2(taxableValue + totalTax);
  } else {
    totalAmount = round2(safeAmount);
    taxableValue = round2(totalAmount / (1 + safeRate / 100));
    totalTax = round2(totalAmount - taxableValue);
  }

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;

  if (supplyType === 'intra') {
    cgstAmount = round2(totalTax / 2);
    sgstAmount = round2(totalTax - cgstAmount);
  } else {
    igstAmount = totalTax;
  }

  return {
    taxableValue,
    cgstAmount,
    sgstAmount,
    igstAmount,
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

export interface GstNumberValidation {
  valid: boolean;
  length: number;
  within16Chars: boolean;
  allowedCharsOnly: boolean;
}

export function validateGstInvoiceNumber(value: string): GstNumberValidation {
  const within16Chars = value.length > 0 && value.length <= 16;
  const allowedCharsOnly = /^[A-Za-z0-9/-]+$/.test(value);
  return {
    valid: within16Chars && allowedCharsOnly,
    length: value.length,
    within16Chars,
    allowedCharsOnly,
  };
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
