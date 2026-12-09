/**
 * Web-app convenience alias for the single source of truth site & brand config.
 * Edit packages/core/src/config/site.ts (or set NEXT_PUBLIC_* env vars) to rename.
 */
export {
  SITE_CONFIG,
  siteConfig,
  getSiteUrl,
  getBrandDisplayHost,
  getWatermarkText,
  isTodoPlaceholder,
  type SiteConfig,
} from '@invoice/core';
