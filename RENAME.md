# Brand & Domain Rename Guide

Changing the product name, tagline, legal entity, support email, or public domain requires editing only **one source config file** plus your environment variables.

---

## 1. Edit the Single Brand Config File

Open [`packages/core/src/config/site.ts`](packages/core/src/config/site.ts) (re-exported by [`apps/web/src/config/site.ts`](apps/web/src/config/site.ts)) and update:

- `BRAND_NAME` (or `NEXT_PUBLIC_BRAND_NAME` env var): Display name across header, footer, titles, Open Graph images, PWA manifest, PDF watermarks, embed SDK, and marketing/legal copy.
- `SHORT_NAME`: Short name for the PWA manifest.
- `tagline` & `description`: Default SEO meta descriptions and social card copy.
- `legalEntityName`: Registered company / proprietor legal name shown in the footer, Terms, Privacy, and About pages.
- `supportEmail`: Customer support and privacy/grievance email address shown on `/contact`, `/privacy`, and abuse links.
- `address`: Registered business address for legal and contact pages.
- `social`: Optional X, LinkedIn, and GitHub URLs.
- `ogImageText` & `themeColor`: Drives `/opengraph-image` and `/icon` automatically.
- `watermarkText` (optional override via `NEXT_PUBLIC_WATERMARK_TEXT`): Text rendered diagonally across free-plan PDFs.

> **Important:** Leave `SITE_CONFIG.internal.mongoDatabase` and `appwriteDatabaseId` unchanged unless migrating database storage intentionally (or override them via `MONGODB_DB` / `APPWRITE_DATABASE_ID` environment variables).

---

## 2. Set Environment Variables (Vercel & Local)

In **Vercel Project Settings -> Environment Variables** (and `apps/web/.env.local` locally):

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_BRAND_NAME=YourNewBrand
NEXT_PUBLIC_LEGAL_ENTITY_NAME=Your Legal Entity Pvt Ltd
NEXT_PUBLIC_SUPPORT_EMAIL=support@yourdomain.com
NEXT_PUBLIC_BUSINESS_ADDRESS=Your Registered Business Address
CANONICAL_REDIRECT=true
```

---

## 3. Logo & Favicon

- **Text Wordmark & Dynamic Icon**: `BrandWordmark`, `/icon` ([`apps/web/src/app/icon.tsx`](apps/web/src/app/icon.tsx)), and `/opengraph-image` ([`apps/web/src/app/opengraph-image.tsx`](apps/web/src/app/opengraph-image.tsx)) automatically update from `SITE_CONFIG` — no manual asset export is needed.
- **Custom Raster Logo/Favicon (optional)**: If replacing the generated icon or wordmark with custom artwork, drop `icon.png` / `favicon.ico` into `apps/web/src/app/` and update [`apps/web/src/components/ui/brand-wordmark.tsx`](apps/web/src/components/ui/brand-wordmark.tsx).

---

## 4. Custom Domain, Search Console & Verification

1. Attach your new custom domain inside Vercel -> **Domains** and point DNS (`A` / `CNAME`) to Vercel.
2. Verify `CANONICAL_REDIRECT=true` and `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` in Vercel Production env vars (not Preview).
3. Register the new domain property in **Google Search Console** and **Bing Webmaster Tools**, then submit `https://yourdomain.com/sitemap.xml`.
4. Confirm `https://yourdomain.com/robots.txt`, `/sitemap.xml`, and `/opengraph-image` reflect the new domain and brand name.

---

## 5. Run Brand Guard & Full Build Checks

Always verify zero hardcoded legacy brand or domain strings remain outside `packages/core/src/config/site.ts` and `RENAME.md`:

```bash
pnpm check:brand
pnpm build
pnpm -r typecheck
pnpm -r test
```
