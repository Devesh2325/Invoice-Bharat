/**
 * SINGLE SOURCE OF TRUTH FOR BRAND, SITE URL & WORKSPACE DEFAULTS.
 *
 * Renaming the product later is a one-file edit here plus updating environment
 * variables (see RENAME.md). No other source file should hardcode the brand
 * name or domain.
 */
/**
 * Resolves the canonical public base URL:
 * 1. Explicit NEXT_PUBLIC_SITE_URL env var
 * 2. Request origin passed by a server handler / header lookup
 * 3. Browser window.location.origin
 * 4. Vercel runtime host env vars (VERCEL_URL)
 * 5. Local development default http://localhost:3000
 */
export declare function getSiteUrl(requestOrigin?: string): string;
/** The site address to print on documents. A temporary *.vercel.app address isn't printed. */
export declare function getBrandDisplayHost(requestOrigin?: string): string;
export declare function getWatermarkText(brandOverride?: string): string;
export declare function isTodoPlaceholder(value?: string | null): boolean;
export interface SiteConfig {
    brandName: string;
    shortName: string;
    tagline: string;
    description: string;
    legalEntityName: string;
    siteUrl: string;
    brandDomain: string;
    supportEmail: string;
    address: string;
    social: {
        x: string;
        linkedin: string;
        github: string;
    };
    watermarkText: string;
    ogImageText: string;
    themeColor: string;
    backgroundColor: string;
    /** Internal storage/database identifiers kept isolated here so existing DB data stays intact across renames. */
    internal: {
        mongoDatabase: string;
        appwriteDatabaseId: string;
        appwriteBucketId: string;
        adminFallbackEmail: string;
        auditFilenamePrefix: string;
        embedGlobalName: string;
    };
}
export declare const SITE_CONFIG: SiteConfig;
export declare const siteConfig: SiteConfig;
