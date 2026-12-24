import { DocumentType } from '../types/document';

export interface NumberingRule {
  prefix: string;
  suffix?: string;
  includeYear?: boolean;
  padLength: number;
  nextNumber: number;
}

export const DEFAULT_NUMBERING_RULES: Record<DocumentType, NumberingRule> = {
  invoice: { prefix: 'INV', includeYear: true, padLength: 5, nextNumber: 1 },
  estimate: { prefix: 'EST', includeYear: true, padLength: 5, nextNumber: 1 },
  purchase_order: { prefix: 'PO', includeYear: true, padLength: 5, nextNumber: 1 },
  receipt: { prefix: 'REC', includeYear: true, padLength: 5, nextNumber: 1 },
  credit_note: { prefix: 'CN', includeYear: true, padLength: 5, nextNumber: 1 },
  debit_note: { prefix: 'DN', includeYear: true, padLength: 5, nextNumber: 1 },
  pro_forma: { prefix: 'PRO', includeYear: true, padLength: 5, nextNumber: 1 },
};

/**
 * Formats a document number according to rule, sequence number, and optional date.
 * E.g., rule prefix "INV", includeYear true, padLength 5, sequence 42 -> "INV-2026-00042"
 * A prefix that already ends in a year, such as "WF-2026", keeps a single, current year.
 */
export function formatDocumentNumber(
  rule: NumberingRule,
  sequence: number,
  date: Date = new Date()
): string {
  let prefix = rule.prefix.trim().replace(/-+$/, '');
  if (rule.includeYear) prefix = prefix.replace(/(^|[^0-9])20\d{2}$/, '').replace(/-+$/, '');
  const parts: string[] = prefix ? [prefix] : [];

  if (rule.includeYear) {
    parts.push(date.getFullYear().toString());
  }

  const paddedSeq = sequence.toString().padStart(rule.padLength, '0');
  parts.push(paddedSeq);

  let formatted = parts.join('-');
  if (rule.suffix) {
    formatted += `-${rule.suffix}`;
  }

  return formatted;
}

/**
 * Resolves next sequence number, guaranteeing monotonic increment and collision avoidance
 */
export function getNextSequenceNumber(
  existingNumbers: string[],
  rule: NumberingRule,
  date: Date = new Date()
): { number: string; sequence: number } {
  let seq = Math.max(1, rule.nextNumber);
  let candidate = formatDocumentNumber(rule, seq, date);

  while (existingNumbers.includes(candidate)) {
    seq++;
    candidate = formatDocumentNumber(rule, seq, date);
  }

  return { number: candidate, sequence: seq };
}

export interface GstNumberValidation {
  valid: boolean;
  length: number;
  within16Chars: boolean;
  allowedCharsOnly: boolean;
}

/** Rule 46 of the CGST Rules: up to 16 characters, using letters, numbers, hyphens and slashes. */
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

/** What GST would not accept in this document number. Null when it's fine or still empty. */
export function getGstNumberWarning(value: string): string | null {
  const number = value.trim();
  if (!number) return null;
  const check = validateGstInvoiceNumber(number);
  if (!check.allowedCharsOnly) return 'GST allows only letters, numbers, hyphens (-) and slashes (/) in this number.';
  if (!check.within16Chars) return `GST allows up to 16 characters in this number. This one has ${check.length}.`;
  return null;
}
