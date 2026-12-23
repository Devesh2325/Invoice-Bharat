import { IndianStateInfo } from './document';
/** GST rates in force since 22 September 2025. Other rates are entered as a custom rate. */
export declare const GST_RATES: readonly [0, 5, 18, 40];
/** The 15th character of a GSTIN, worked out from the first 14. */
export declare function gstinCheckCharacter(first14: string): string;
export interface GstinCheck {
    valid: boolean;
    /** Set when the number is wrong. An empty GSTIN is fine, because not every business has one. */
    error?: string;
    /** Set when the number is valid but belongs to a different state from the one chosen. */
    warning?: string;
}
export declare function validateGstin(gstin?: string, state?: string): GstinCheck;
/** Finds a state from its list label ("27 - Maharashtra") or its name. */
export declare function findIndianState(state?: string): IndianStateInfo | undefined;
/** An Indian state always belongs to India. Any other state leaves the country as it was. */
export declare function countryForState(state: string | undefined, country: string): string;
/** True when a tax ID in this place must be a GSTIN. */
export declare function usesGstin(currency: string | undefined, address?: {
    state?: string;
    country?: string;
}): boolean;
