/**
 * SINGLE SOURCE OF TRUTH FOR BRAND, SITE URL & WORKSPACE DEFAULTS.
 *
 * Renaming the product later is a one-file edit here plus updating environment
 * variables (see RENAME.md). No other source file should hardcode the brand
 * name or domain.
 */

declare const process: {
  env: Record<string, string | undefined>;
};

const readEnv = (getter: () => string | undefined): string => {
  try {
    return (getter() || '').trim();
  } catch {
    return '';
  }
};

const normalizeUrl = (raw?: string | null): string => {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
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
export function getSiteUrl(requestOrigin?: string): string {
  if (envSiteUrl) return envSiteUrl;
  const normalizedRequest = normalizeUrl(requestOrigin);
  if (normalizedRequest) return normalizedRequest;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  const vercelHost =
    readEnv(() => process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
    readEnv(() => process.env.VERCEL_URL);
  if (vercelHost) return normalizeUrl(vercelHost);
  return 'http://localhost:3000';
}

/** The site address to print on documents. A temporary *.vercel.app address isn't printed. */
export function getBrandDisplayHost(requestOrigin?: string): string {
  let host: string;
  try {
    host = new URL(getSiteUrl(requestOrigin)).host;
  } catch {
    host = getSiteUrl(requestOrigin).replace(/^https?:\/\//i, '');
  }
  return host.endsWith('.vercel.app') ? '' : host;
}

export function getWatermarkText(brandOverride?: string): string {
  const custom = readEnv(() => process.env.NEXT_PUBLIC_WATERMARK_TEXT);
  if (!brandOverride && custom) return custom;
  return `${(brandOverride || BRAND_NAME).toUpperCase()} FREE INVOICE`;
}

export function isTodoPlaceholder(value?: string | null): boolean {
  return !value || value.trim().length === 0 || value.trim().startsWith('TODO_OWNER');
}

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

export const SITE_CONFIG: SiteConfig = {
  brandName: BRAND_NAME,
  shortName: SHORT_NAME,
  tagline: envTagline || 'GST & Multi-Currency Invoice Generator',
  description:
    envDescription ||
    'Create GST, VAT & sales tax invoices, estimates, and purchase orders with UPI payment QR codes and instant PDF/Excel export.',
  // Unset company details are left out of pages. docs/OWNER_TODO.md lists the variables to fill in.
  legalEntityName: envLegalEntity || BRAND_NAME,
  siteUrl: getSiteUrl(),
  brandDomain: getBrandDisplayHost(),
  supportEmail: envSupportEmail,
  address: envAddress,
  social: {
    x: readEnv(() => process.env.NEXT_PUBLIC_SOCIAL_X),
    linkedin: readEnv(() => process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN),
    github: readEnv(() => process.env.NEXT_PUBLIC_SOCIAL_GITHUB),
  },
  watermarkText: getWatermarkText(BRAND_NAME),
  ogImageText:
    readEnv(() => process.env.NEXT_PUBLIC_OG_IMAGE_TEXT) ||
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
