import { getCurrencyTaxProfile } from './currency';
import { INDIAN_STATES, IndianStateInfo } from './document';

/** GST rates in force since 22 September 2025. Other rates are entered as a custom rate. */
export const GST_RATES = [0, 5, 18, 40] as const;

/**
 * Codes that are valid in a GSTIN but aren't places to pick from a state list: the old Daman & Diu
 * and Andhra Pradesh codes, other territory, and centre jurisdiction.
 */
const OTHER_GST_CODES = ['25', '28', '97', '99'];

const GSTIN_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// The 14th letter is Z for a normal business, and D or C for tax deducted or collected at source.
const GSTIN_FORMAT = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z][ZDC][0-9A-Z]$/;
// Embassies, UN bodies and non-resident taxpayers have their own 15-character form, with no check here beyond its shape.
const UIN_FORMAT = /^\d{4}[A-Z]{3}\d{5}(?:[UO]N|OS)[0-9A-Z]$/;

/** The 15th character of a GSTIN, worked out from the first 14. */
export function gstinCheckCharacter(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = GSTIN_CHARS.indexOf(first14[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return GSTIN_CHARS[(36 - (sum % 36)) % 36];
}

export interface GstinCheck {
  valid: boolean;
  /** Set when the number is wrong. An empty GSTIN is fine, because not every business has one. */
  error?: string;
  /** Set when the number is valid but belongs to a different state from the one chosen. */
  warning?: string;
}

export function validateGstin(gstin?: string, state?: string): GstinCheck {
  const value = (gstin || '').trim().toUpperCase();
  if (!value) return { valid: true };
  if (value.length !== 15) {
    return { valid: false, error: `GSTIN must have 15 characters. This one has ${value.length}.` };
  }

  const code = value.slice(0, 2);
  const isUin = UIN_FORMAT.test(value);
  if (!isUin && !GSTIN_FORMAT.test(value)) {
    return { valid: false, error: 'GSTIN format is wrong. Example: 27ABCDE1234F1Z0.' };
  }
  const gstState = INDIAN_STATES.find((s) => s.code === code);
  if (!gstState && !OTHER_GST_CODES.includes(code)) {
    return { valid: false, error: `GSTIN starts with ${code}, which is not a state code.` };
  }
  if (!isUin && gstinCheckCharacter(value.slice(0, 14)) !== value[14]) {
    return { valid: false, error: 'GSTIN is not correct. Please check for a typing mistake.' };
  }

  const chosen = findIndianState(state);
  if (gstState && chosen && chosen.code !== code) {
    return { valid: true, warning: `This GSTIN is from ${gstState.name}, but the state is ${chosen.name}.` };
  }
  return { valid: true };
}

/** Finds a state from its list label ("27 - Maharashtra") or its name. */
export function findIndianState(state?: string): IndianStateInfo | undefined {
  const value = (state || '').trim().toLowerCase();
  if (!value) return undefined;
  return INDIAN_STATES.find((s) => s.label.toLowerCase() === value || s.name.toLowerCase() === value);
}

/** An Indian state always belongs to India. Any other state leaves the country as it was. */
export function countryForState(state: string | undefined, country: string): string {
  // Pakistan has a Punjab too, so the name alone doesn't settle it.
  const isAmbiguous = (state || '').trim().toLowerCase() === 'punjab' && Boolean(country.trim());
  return findIndianState(state) && !isAmbiguous ? 'India' : country;
}

/** True when a tax ID in this place must be a GSTIN. */
export function usesGstin(currency: string | undefined, address?: { state?: string; country?: string }): boolean {
  if ((currency || 'INR').toUpperCase() !== 'INR') return false;
  return !(address?.country || '').trim() || isInIndia(address);
}

function isInIndia(address?: { state?: string; country?: string }): boolean {
  const country = (address?.country || '').trim().toLowerCase();
  return country === 'india' || country === 'in' || Boolean(findIndianState(address?.state));
}

/**
 * What to call a business's tax ID on a document. An Indian business has a GSTIN whatever currency it
 * bills in. Everyone else gets the name used in the currency's country.
 */
export function getTaxIdLabel(currency: string | undefined, address?: { state?: string; country?: string }): string {
  if (usesGstin(currency, address) || isInIndia(address)) return 'GSTIN';
  const profile = getCurrencyTaxProfile(currency);
  // "Invoice Reg. No. (T+13 digits)" has a hint for whoever fills it in, which doesn't belong in print.
  return profile.isIndiaGst ? 'Tax ID' : profile.taxIdLabel.replace(/\s*\(.*\)$/, '');
}
