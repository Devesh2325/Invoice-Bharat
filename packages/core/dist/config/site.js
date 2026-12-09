/**
 * SINGLE SOURCE OF TRUTH FOR BRAND, SITE URL & WORKSPACE DEFAULTS.
 *
 * Renaming the product later is a one-file edit here plus updating environment
 * variables (see RENAME.md). No other source file should hardcode the brand
 * name or domain.
 */
const readEnv = (getter) => {
    try {
        return (getter() || '').trim();
    }
    catch {
        return '';
    }
};
const normalizeUrl = (raw) => {
    const trimmed = (raw || '').trim().replace(/\/+$/, '');
    if (!trimmed)
        return '';
    if (/^https?:\/\//i.test(trimmed))
        return trimmed;
    return trimmed.startsWith('localhost') || trimmed.startsWith('127.0.0.1')
        ? `http://${trimmed}`
        : `https://${trimmed}`;
};
const envBrandName = readEnv(() => process.env.NEXT_PUBLIC_BRAND_NAME);
const envSiteUrl = normalizeUrl(readEnv(() => process.env.NEXT_PUBLIC_SITE_URL));
const envTagline = readEnv(() => process.env.NEXT_PUBLIC_BRAND_TAGLINE);
const envDescription = readEnv(() => process.env.NEXT_PUBLIC_BRAND_DESCRIPTION);
const envLegalEntity = readEnv(() => process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME);
const envSupportEmail = readEnv(() => process.env.NEXT_PUBLIC_SUPPORT_EMAIL);
const envAddress = readEnv(() => process.env.NEXT_PUBLIC_BUSINESS_ADDRESS);
const BRAND_NAME = envBrandName || 'Invoxa';
const SHORT_NAME = readEnv(() => process.env.NEXT_PUBLIC_SHORT_NAME) || BRAND_NAME;
/**
 * Resolves the canonical public base URL:
 * 1. Explicit NEXT_PUBLIC_SITE_URL env var
 * 2. Request origin passed by a server handler / header lookup
 * 3. Browser window.location.origin
 * 4. Vercel runtime host env vars (VERCEL_URL)
 * 5. Local development default http://localhost:3000
 */
export function getSiteUrl(requestOrigin) {
    if (envSiteUrl)
        return envSiteUrl;
    const normalizedRequest = normalizeUrl(requestOrigin);
    if (normalizedRequest)
        return normalizedRequest;
    if (typeof window !== 'undefined' && window.location?.origin) {
        return window.location.origin;
    }
    const vercelHost = readEnv(() => process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
        readEnv(() => process.env.VERCEL_URL);
    if (vercelHost)
        return normalizeUrl(vercelHost);
    return 'http://localhost:3000';
}
export function getBrandDisplayHost(requestOrigin) {
    try {
        return new URL(getSiteUrl(requestOrigin)).host;
    }
    catch {
        return getSiteUrl(requestOrigin).replace(/^https?:\/\//i, '');
    }
}
export function getWatermarkText(brandOverride) {
    const custom = readEnv(() => process.env.NEXT_PUBLIC_WATERMARK_TEXT);
    if (!brandOverride && custom)
        return custom;
    return `${(brandOverride || BRAND_NAME).toUpperCase()} FREE INVOICE`;
}
export function isTodoPlaceholder(value) {
    return !value || value.trim().length === 0 || value.trim().startsWith('TODO_OWNER');
}
export const SITE_CONFIG = {
    brandName: BRAND_NAME,
    shortName: SHORT_NAME,
    tagline: envTagline || 'GST & Multi-Currency Invoice Generator',
    description: envDescription ||
        'Create tax invoices, estimates, purchase orders and credit notes with automatic GST, VAT or sales tax calculations, UPI payment QR codes, and PDF/Excel downloads.',
    legalEntityName: envLegalEntity || 'TODO_OWNER: Legal Entity Name',
    siteUrl: getSiteUrl(),
    brandDomain: getBrandDisplayHost(),
    supportEmail: envSupportEmail || 'TODO_OWNER: support@yourdomain.com',
    address: envAddress || 'TODO_OWNER: Registered Business Address',
    social: {
        x: readEnv(() => process.env.NEXT_PUBLIC_SOCIAL_X),
        linkedin: readEnv(() => process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN),
        github: readEnv(() => process.env.NEXT_PUBLIC_SOCIAL_GITHUB),
    },
    watermarkText: getWatermarkText(BRAND_NAME),
    ogImageText: readEnv(() => process.env.NEXT_PUBLIC_OG_IMAGE_TEXT) ||
        'Free GST & Multi-Currency Invoice Generator • Instant A4 PDF & UPI QR',
    themeColor: '#5b4bff',
    backgroundColor: '#f8fafc',
    internal: {
        mongoDatabase: 'invoxa',
        appwriteDatabaseId: 'invoxa_main',
        appwriteBucketId: 'invoxa_assets',
        adminFallbackEmail: readEnv(() => process.env.SUPER_ADMIN_EMAIL) || 'admin@localhost',
        auditFilenamePrefix: 'platform',
        embedGlobalName: 'InvoiceEmbed',
    },
};
export const siteConfig = SITE_CONFIG;
