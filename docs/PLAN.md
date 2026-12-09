# Execution Plan: SEO, Trust, Monetization-Readiness & Rename-Safety

_Generated in Phase 0 Recon from direct inspection of the codebase._

---

## 1. Phase 0 Reconnaissance Summary (Verified Against Code)

### 1.1 Framework, Packages & Versions
- **Monorepo**: `pnpm@9.15.9` workspaces + `turbo@^2.4.2` (`turbo.json`), TypeScript `^5.7.3`
- **Web App (`apps/web`)**: Next.js `14.2.35` (`package.json`: `"^14.2.24"`), React `18.3.1`, Tailwind CSS `^3.4.17`, Radix UI primitives, `lucide-react@^0.475.0`, `zod@^3.24.2`, `decimal.js@^10.5.0`
- **Build Config Caveat (`apps/web/next.config.js`)**: Sets `eslint: { ignoreDuringBuilds: true }` and `typescript: { ignoreBuildErrors: true }`. Therefore `pnpm build` alone does **not** guarantee clean lint or types; `pnpm -r typecheck` and `pnpm lint` must always be run explicitly. Also `transpilePackages: ['@invoice/core', '@invoice/theme', '@invoice/api', '@invoice/ui']`.
- **Workspace Packages**:
  - `packages/core`: Calculation engine (`financial-engine.ts`), NPCI UPI QR encoder (`qr-encoder.ts`), Zod schemas, document numbering, currencies, central `APP_CONFIG`, embed protocol.
  - `packages/theme`: `TEMPLATES` registry (18 selectable templates + 3 retired designs `za-vat`, `nz-gst`, `mx-iva`), config-driven A4 HTML renderer (`invoice-templates.ts`).
  - `packages/api`: `TenantApi`, `AdminApi`, `TeamApi`, `BlogApi`, `AppwriteAdapter`, legacy `@supabase/supabase-js` fallback.
  - `packages/ui`: Shared `cn` helper and design tokens.
- **Mobile App (`apps/mobile_flutter`)**: Standalone Flutter app (not part of the pnpm build).

### 1.2 Routing Style & Current SEO State
- **Next.js App Router** (`apps/web/src/app/`).
- **Critical SEO Gap**: Almost all public pages (`/`, `/features`, `/templates`, `/templates/[slug]`, `/pricing`, `/faq`, `/blog`, `/blog/[slug]`, `/create`, `/login`, `/signup`, `/about`, `/contact`, `/terms`, `/privacy`, `/integrations`, `/white-label`, `/share/[token]`) currently have `'use client'` at the top of `page.tsx`, preventing per-route `metadata` / `generateMetadata` exports and causing titles, descriptions, canonical URLs, and FAQ answers (`{open && ...}`) to miss server-rendered SEO output.
- **Middleware (`apps/web/src/middleware.ts`)**: Currently only matches `['/admin', '/admin/:path*', '/embed']`. No host canonicalization redirect exists yet.
- **Metadata / Crawling Gaps**:
  - `apps/web/src/app/layout.tsx`: Hardcodes `metadataBase` and `openGraph.url` to `https://${APP_CONFIG.brandDomain}` (`https://invoxa.io`), causing host mismatch when served on `*.vercel.app` or a custom domain.
  - `apps/web/public/robots.txt`: Hardcodes `Sitemap: https://billcraft.io/sitemap.xml` and does **not** disallow `/api/`.
  - `apps/web/src/app/sitemap.ts`: Includes `/login` and `/signup`; omits `/templates/[slug]`, `/blog/[slug]`, and `/tools/*`.
  - No `manifest.ts` or dynamic `opengraph-image.tsx` exists in `apps/web/src/app/`.

### 1.3 Auth Provider
- **No external SaaS auth SDK in active web login/signup**:
  - **Workspace Owners (Customers)**: Passwords are hashed client-side using Web Crypto PBKDF2-SHA256 (`210000` iterations, `apps/web/src/lib/auth/password.ts`) and registered/verified server-side via `POST /api/workspaces/register` and `POST /api/workspaces/login`, which sets an `httpOnly` HMAC-SHA256 cookie (`invoxa_workspace_session`, 30 days) in `apps/web/src/lib/auth/admin-session.ts`. Client UI state (`TenantProvider` in `apps/web/src/lib/auth/tenant-context.tsx`) still reads the active user/session snapshot from `localStorage` (`billcraft_current_user`, `billcraft_active_tenant_id`), and `login/page.tsx` falls back to `localStorage` (`billcraft_registered_users`) for legacy local-only accounts. Team members do not have individual login credentials.
  - **Super Admin**: `POST /api/admin/login` validates `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` from server env vars with constant-time SHA-256 comparison and in-memory IP lockout (5 attempts / 15 min), setting an `httpOnly` HMAC-SHA256 cookie (`invoxa_admin_session`, 8 hours) verified in `middleware.ts` and `isAdminRequest()`. Note: `getSessionSecret()` falls back to a public constant `'invoxa_default_secure_public_signing_secret_key_v1_2026_production'` if `ADMIN_SESSION_SECRET` is unset or under 32 chars.

### 1.4 Database & Storage
- **Server Shared Platform Store (`apps/web/src/lib/server/platform-store.ts`)**: Used by `/api/inquiries`, `/api/platform/*`, `/api/workspaces/*`, `/api/share`, `/api/share/guest`, and `/api/admin/*`. Priority order:
  1. **MongoDB** (`mongodb@^6` via `MONGODB_URI`, collection `platform_records`, database `MONGODB_DB || 'invoxa'`).
  2. **Appwrite Server REST** (`APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_DATABASE_ID || 'invoxa_main'`, `APPWRITE_API_KEY`).
  3. **Local JSON file** (`apps/web/.data/platform-store.json`) in non-production, returning HTTP `503` in production if neither DB is configured.
- **Browser & Tenant Data Store (`packages/api/src/index.ts`, `apps/web/src/lib/storage/indexed-db.ts`)**:
  - Client CRUD reads/writes browser `localStorage` (`billcraft_*` keys), optional Appwrite client SDK (when `NEXT_PUBLIC_APPWRITE_PROJECT_ID` is set), or legacy Supabase JS. `PlatformProvider` (`apps/web/src/lib/platform/platform-provider.tsx`) runs `syncWorkspaceData()` (`apps/web/src/lib/platform/data-sync.ts`) to sync deltas with `/api/workspaces/[id]/data` into MongoDB (`PlatformStore`).
  - Anonymous/local drafts are stored in browser IndexedDB (`invoice_generator_db` v1) and sender convenience cache in `localStorage` (`invoxa_last_sender`).
  - **Verified Truth About Anonymous Data Handling**: Editing, calculating live preview totals, and downloading PDF/PNG/Excel/CSV or printing happen locally in the browser without creating a server record. **However**, clicking **Save draft** posts calculation inputs to `POST /api/calculate`, and clicking **Save draft**, **Save invoice**, or opening **Send or share** as a guest calls `POST /api/share/guest`, storing a snapshot of that document on the server (`platform_records` under `lookup: 'guest'`) so generated `sv1.` share links can open across devices. Privacy Policy copy must state this accurately.

### 1.5 How PDFs Are Generated
- `apps/web/src/components/document/document-builder.tsx` and `apps/web/src/app/share/[token]/page.tsx` mount a hidden off-screen A4 sheet (`.print-only-sheet` containing `<DocumentPreview captureId="invoice-pdf-export-sheet" isPrintOnly />`).
- `DocumentPreview` maps `DocumentModel` -> `mapCanonicalDocumentToTemplateInv(document)` and calls `renderInvoice(invData, templateId, templateOptions)` (`packages/theme/src/invoice-templates.ts`), producing `794px × min 1123px` inline-styled HTML with Google Fonts stylesheet links.
- `exportDocumentToPdf()` (`apps/web/src/lib/pdf/export-pdf.ts`) awaits `document.fonts.ready`, captures `#invoice-pdf-export-sheet` to a 2x `<canvas>` via `html2canvas@^1.4.1`, embeds PNG pages into an A4 `jspdf@^2.5.2` document (`unit: 'pt'`, `format: 'a4'`), and triggers either `navigator.share({ files: [pdfFile] })` on mobile devices or Blob link download.
- Print (`triggerPrint()`) triggers `window.print()`, styled via `@media print` in `apps/web/src/app/globals.css`.
- Excel (`exceljs@4.4.0`), CSV, and PNG exports live in `apps/web/src/lib/export/export-document.ts`.

### 1.6 Where the Watermark Is Applied
1. **`packages/theme/src/invoice-templates.ts` (`renderInvoice`, lines 894–947)**:
   - Evaluates `hasWatermark = Boolean(opts.watermark ?? inv.watermark ?? false)`.
   - Renders rotated center overlay: `'INVOXA FREE INVOICE'` + `'invoice-generator-web-xi.vercel.app'`.
   - Renders dashed footer strip: `'⚡ Generated with <b>Invoxa Free</b> • invoice-generator-web-xi.vercel.app'` + `'Upgrade to Pro to remove watermark'`.
2. **`apps/web/src/components/document/document-preview.tsx` (lines 53–60, 92, 293–306)**:
   - Checks `isPaidPlan` (`activeTenant?.isWhiteLabel || PLANS[plan]?.canRemoveWatermark`). Anonymous users (`!activeTenant`) have `isPaidPlan = false`.
   - Passes `watermark: effectiveShowWatermark` to `renderInvoice` / `renderInvoiceDocument` (affecting preview iframe, hidden PDF capture sheet, and print sheet).
   - Displays live preview banner `'⚡ Invoxa Free Preview • Generated at invoice-generator-web-xi.vercel.app'` with `'Remove Watermark with Pro →'`.
3. **`apps/web/src/app/share/[token]/page.tsx` (lines 378, 393) + `apps/web/src/app/api/share/route.ts` + `apps/web/src/app/api/share/guest/route.ts`**:
   - Passes `showWatermark={!canRemoveWatermark}` to preview and PDF export containers; `/api/share` computes `canRemoveWatermark` from workspace plan/white-label status; `/api/share/guest` always sets `canRemoveWatermark: false`.

### 1.7 Free-Plan Limit Enforcement (Anonymous vs. Signed-In)
- **Plan Constants (`packages/core/src/types/team.ts` & `packages/core/src/config/app-config.ts`)**:
  - `PLANS.starter.maxInvoicesPerMonth = 7`, `APP_CONFIG.trialInvoiceLimit = 7`, `APP_CONFIG.plans.starter.invoiceLimit = 7`.
  - `APP_CONFIG.plans.anonymous` declares `invoiceLimit: 0, canSave: false`, but **only template gating (`FREE_TEMPLATE_IDS`: 13 templates free, 5 paid) is enforced on anonymous users in `DocumentBuilder`**.
- **Signed-In (`starter`) Users**:
  - Enforced client-side inside `TenantApi.saveDocument()` (`packages/api/src/index.ts:524-550`) and `AppwriteAdapter.saveDocument()` (`packages/api/src/appwrite-adapter.ts:387`).
  - Checks total saved documents across **all document types** in the workspace (`existingDocs.length >= 7`, i.e., lifetime workspace cap despite the property name `maxInvoicesPerMonth`) and template entitlement (`isTemplateAllowedForPlan`), throwing `PlanLimitReachedError`, which opens `<UpgradePlanModal>`.
  - `TrialCounterBadge` shows usage in `/dashboard`.
  - Downloading PDF / PNG / Excel / CSV or printing does **not** increment or check the limit unless saving. `/api/workspaces/[id]/data` (`POST`) does not re-check the 7-document count server-side.
- **Anonymous (Signed-Out) Users**:
  - When `!activeTenant?.id`, `DocumentBuilder` saves only to browser IndexedDB (`saveDocument(documentModel)`) and `/api/share/guest`, **without calling `TenantApi.saveDocument()`**.
  - Therefore **there is NO 7-document limit enforced for anonymous users** in the current implementation; anonymous users can create, download, print, share, and store documents locally in IndexedDB without a count limit, subject to free templates (`FREE_TEMPLATE_IDS`, 13 templates) and free watermarks.

### 1.8 Product Capability Fact-Checks (For Copy Accuracy)
- **Currencies**: `CURRENCIES` in `packages/core/src/types/currency.ts` explicitly defines **11 currencies** (`USD`, `INR`, `EUR`, `GBP`, `CAD`, `AUD`, `JPY`, `SGD`, `AED`, `CHF`, `KWD`), and `<select>` in `InvoiceOptionsBar` only displays those 11. Note: `apps/web/src/app/page.tsx:147` currently falsely claims `'150+ Currencies'` (while `features/page.tsx` dynamically outputs `11 currencies`). Fix copy to accurately say 11 built-in currencies (with custom decimal precision and multi-currency templates).
- **GST E-Invoice IRN & Return Filing**: **Not implemented** anywhere in the codebase. The app performs deterministic GST math (CGST/SGST/IGST), HSN/SAC formatting, Indian state code mapping, and NPCI UPI payment QR SVG generation, but does **not** connect to NIC/IRP for e-Invoice IRN generation, signed NIC QR codes, or GSTR-1/GSTR-3B portal filing.
- **Tax Compliance Claims**: `apps/web/src/app/page.tsx:470` (`100% Tax Compliant`), `apps/web/src/app/page.tsx:553` (`verified PDF`), `apps/web/src/app/blog/page.tsx:193`, `apps/web/src/app/blog/[slug]/page.tsx:147` (`100% compliant GST invoices`), and `apps/web/src/app/share/[token]/page.tsx:355` (`Verified Digital Copy`) must be replaced with honest formatting/calculation disclaimers advising CA/tax-advisor verification.
- **Templates**: 18 selectable templates across 3 categories (`13` free, `5` Pro/Enterprise: `dark-tech`, `eu-reverse-charge`, `proforma`, `credit-note`, `quotation`).
- **Pricing UI Inconsistency**: `src/app/page.tsx` lacks the yearly toggle and calls plans `Free Starter / Professional / Enterprise`, whereas `src/app/pricing/page.tsx` currently enables a `Monthly / Yearly` toggle (`Free / Pro / Enterprise`). Phase 5 requires annual-billing toggle and optional low-priced Starter tier behind default-OFF feature flags.

---

## 2. Complete Inventory of Hard-Coded Brand & Domain Occurrences

### 2.1 `"Invoxa"` / `"invoxa"` (Case-Insensitive, Excluding Compiled `dist/` and `.dart_tool/`)

#### A. Central Config & Theme Rendering (User-Facing & Document Output)
- `packages/core/src/config/app-config.ts` — `brandName: 'Invoxa'`, `brandDomain: 'invoxa.io'`, `supportEmail: 'support@invoxa.io'`, `superAdmin.email: 'admin@invoxa.io'`, `defaultDatabaseId: 'invoxa_main'`, `assets: 'invoxa_assets'`
- `packages/theme/src/invoice-templates.ts` — Hardcoded `'INVOXA FREE INVOICE'`, `'invoice-generator-web-xi.vercel.app'`, `'⚡ Generated with <b>Invoxa Free</b>'`
- `apps/web/src/components/document/document-preview.tsx` — Hardcoded `'⚡ Invoxa Free Preview'` and `'invoice-generator-web-xi.vercel.app'`

#### B. Web App Copy, UI, Comments, i18n & Tests (`apps/web`)
- `apps/web/src/app/page.tsx` — 5 occurrences (`Invoxa` in `FAQS` Q&A and `'Standard Invoxa watermark'`) + `'150+ Currencies'`, `'100% Tax Compliant'`, `'verified PDF'`
- `apps/web/src/app/admin/teams/page.tsx` — `'admin@invoxa.io'` fallback during impersonation
- `apps/web/src/app/admin/users/page.tsx` — `'admin@invoxa.io'` fallback during impersonation
- `apps/web/src/components/layout/tenant-layout.tsx` — `'admin@invoxa.io'` fallback during impersonation
- `apps/web/src/app/admin/audit/page.tsx` — Download filename `` `invoxa_audit_logs_${Date.now()}.json` ``
- `apps/web/src/app/globals.css` — Comment mentioning `Invoxa gradient`
- `apps/web/src/lib/i18n/locales/en.json` — `"appName": "Invoxa"`
- `apps/web/src/lib/i18n/locales/hi.json` — `"appName": "Invoxa"`
- `apps/web/src/lib/i18n/locales/hi-phrases.json` — `"Is Invoxa free?": "क्या Invoxa मुफ़्त है?"`
- `apps/web/test/platform-api.test.ts` — Temp dir `'invoxa-store-'`

#### C. Embed SDK, Integration Snippets & Internal Event/Storage/Cookie/DB Keys
- `apps/web/public/embed.js` — Comments, `YOUR-INVOXA-DOMAIN`, `window.Invoxa`, `Invoxa.mount`, `'Invoxa: ...'`, `invoxa:ready|init|change|save|error`
- `packages/core/src/embed/index.ts` — `EMBED_MESSAGES` (`invoxa:ready|init|change|save|error`)
- `apps/web/src/app/embed/page.tsx` — JSDoc mentioning `invoxa:init`
- `apps/web/src/app/dashboard/developers/page.tsx` — References `window.Invoxa` / `Invoxa.mount`
- `apps/web/src/lib/integration/stacks.ts` — Code samples using `Invoxa.mount` / `window.Invoxa`
- `apps/web/src/app/blog/page.tsx`, `apps/web/src/app/blog/[slug]/page.tsx`, `apps/web/src/lib/platform/blog-sync.ts`, `packages/api/src/blog.ts` — Window event `'invoxa-blog-updated'`
- `apps/web/src/app/templates/page.tsx`, `apps/web/src/components/document/document-builder.tsx`, `apps/web/src/lib/platform/platform-provider.tsx`, `packages/api/src/admin.ts` — Window events `'invoxa-templates-updated'`, `'invoxa-generator-settings-updated'`, `'invoxa-plans-changed'` & `localStorage` keys `'invoxa_last_sender'`, `'invoxa_custom_terminology'`, `'invoxa_generator_field_settings'`
- `apps/web/src/lib/auth/admin-session.ts` — Cookies `'invoxa_admin_session'`, `'invoxa_workspace_session'`, fallback secret `'invoxa_default_secure_public_signing_secret_key_v1_2026_production'`
- `apps/web/src/lib/server/platform-store.ts` — Fallback DB names `'invoxa_main'`, `'invoxa'`

#### D. Scripts, Docs, Env & Mobile App
- `.env.example` — `'invoxa_main'`, `'invoxa_assets'`, `'invoxa'`, `'invoxa_dev'`
- `CLAUDE.md` — Project documentation
- `scripts/data-cleanup-dryrun.cjs`, `scripts/data-cleanup-dryrun.ts` — `'admin@invoxa.io'`, `'Invoxa'`, `'INVOXA ...'`
- `scripts/setup-appwrite.ts`, `scripts/setup-platform-store.ts` — `'invoxa_main'`, `'invoxa_assets'`, `'Invoxa'`
- `apps/mobile_flutter/` (`README.md`, `pubspec.yaml`, `lib/main.dart`, `lib/core/constants/app_constants.dart`, `lib/ui/views/dashboard_view.dart`, `lib/ui/views/invoice_detail_view.dart`, `test/widget_test.dart`, `web/index.html`, `web/manifest.json`, `android/...`) — Standalone Flutter app references (`invoxa_mobile`, `Invoxa`, `com.invoxa.mobile`, `com.example.invoxa_mobile`).

### 2.2 Hard-Coded Domains (`invoxa.io`, `billcraft.io`, `invoice-generator-web-xi.vercel.app`)
- `apps/web/public/robots.txt` — `Sitemap: https://billcraft.io/sitemap.xml`
- `apps/web/src/components/document/document-preview.tsx` — `invoice-generator-web-xi.vercel.app`
- `packages/theme/src/invoice-templates.ts` — `invoice-generator-web-xi.vercel.app` (both watermark overlay and watermark footer)
- `packages/core/src/config/app-config.ts` — `brandDomain: 'invoxa.io'`, `supportEmail: 'support@invoxa.io'`, `superAdmin.email: 'admin@invoxa.io'`
- `apps/web/src/app/admin/teams/page.tsx`, `apps/web/src/app/admin/users/page.tsx`, `apps/web/src/components/layout/tenant-layout.tsx` — `'admin@invoxa.io'`
- `scripts/data-cleanup-dryrun.cjs`, `scripts/data-cleanup-dryrun.ts` — `'admin@invoxa.io'`
- `apps/web/src/lib/platform/platform-provider.tsx` — `.endsWith('.vercel.app')` check for ignoring custom white-label host lookup on Vercel preview/default hosts.

### 2.3 Legacy Brand `"BillCraft"` / `"billcraft"`
- User-facing / docs / tests: `.env.example`, `README.md`, `CLAUDE.md`, `apps/web/public/robots.txt`, `apps/web/e2e/invoice-workflows.spec.ts`, `packages/ui/src/design-tokens.ts` (`* BillCraft Design System Tokens`), `packages/api/src/blog.ts` (3 seeded blog posts mention `BillCraft` inline!).
- Internal browser `localStorage` keys & window event names (`billcraft_*` / `billcraft-*`) across 26 web/api/script files (`CLAUDE.md` notes these were intentionally kept so browser storage isn't orphaned, unless migrating cleanly with fallback readers).

---

## 3. Architectural Decisions / Open Questions Before Phase 1
1. **`check:brand` scope & backward compatibility with internal keys**:
   - Replacing all user-facing brand strings, URLs, emails, PDF watermarks, `embed.js` / UI copy, blog posts, and `robots.txt` is straightforward via central `site` config.
   - Legacy internal keys (`billcraft_*` `localStorage` keys, `invoxa_admin_session` / `invoxa_workspace_session` cookies, `MONGODB_DB` default `'invoxa'`, Appwrite DB ID `'invoxa_main'`, and `apps/mobile_flutter` outside Next.js web):
   - **Recommended approach**:
     1. Replace ALL user-facing/URL/email/watermark/embed-docs/i18n/seed-blog occurrences of `Invoxa`, `BillCraft`, `invoxa.io`, `billcraft.io`, and `invoice-generator-web-xi.vercel.app` via `SITE_CONFIG` (`apps/web/src/config/site.ts` synced with `packages/core/src/config/site.ts` so `@invoice/theme` shares the single source of truth).
     2. Rename neutral internal event/storage/cookie names OR alias old keys cleanly in readers while switching writers, AND clarify whether `apps/mobile_flutter` and historical docs (`CLAUDE.md`, legacy `billcraft_*` storage keys) should be excluded or scrubbed so `pnpm check:brand` enforces strict CI safety.
2. **Placeholders for Real Company Details (`TODO_OWNER`)**:
   - Until real details are supplied, `site.ts` will export explicit `TODO_OWNER_*` / `TODO_OWNER` markers for `legalEntityName`, `supportEmail`, `address`, and `social` links.

---

## 4. Phased Implementation Roadmap

### Phase 1: Rename-Safe Brand Centralization
- **Config Single Source of Truth**:
  - Create `packages/core/src/config/site.ts` and re-export from `apps/web/src/config/site.ts` (keeping `APP_CONFIG` wired to `SITE_CONFIG` so no duplication occurs between `@invoice/core`, `@invoice/theme`, `@invoice/api`, and `apps/web`).
  - Export: `brandName`, `tagline`, `description`, `legalEntityName` (`TODO_OWNER: Legal Entity Name`), `siteUrl` (reads `NEXT_PUBLIC_SITE_URL`, defaults gracefully in dev/Vercel via `VERCEL_URL` / request origin), `brandDomain` (derived from `siteUrl`), `supportEmail` (`TODO_OWNER: support@...`), `adminFallbackEmail`, `address` (`TODO_OWNER: Registered Business Address`), `social` links (`x`, `linkedin`, `github` optional/empty until filled), `watermarkText`, `watermarkFooterText`, `ogImageText`, `themeColor`, and `shortName`.
- **Replace Every Hard-Coded Occurrence**:
  - Update `packages/theme/src/invoice-templates.ts` (`watermarkText`, clickable URL from `SITE_CONFIG`, white-label suppression).
  - Update `apps/web/src/components/document/document-preview.tsx` watermark banner to use `SITE_CONFIG.brandName` & `SITE_CONFIG.siteUrl`.
  - Create a `<BrandWordmark />` component (`apps/web/src/components/ui/brand-wordmark.tsx`) driven by `SITE_CONFIG` (used in `PublicHeader`, `PublicFooter`, `/login`, `/signup`, `TenantLayout`), respecting white-label overrides.
  - Update all marketing pages, legal pages, blog posts (`SEEDED_BLOG_POSTS` in `packages/api/src/blog.ts`), i18n JSONs (`en.json`, `hi.json`, `hi-phrases.json`), `public/embed.js` / integration docs, `public/robots.txt` -> `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/manifest.ts`, `src/app/layout.tsx`.
  - Add dynamic `apps/web/src/app/opengraph-image.tsx` (and/or `twitter-image.tsx`) rendered with Next `ImageResponse` from `SITE_CONFIG` (`brandName`, `tagline`, `ogImageText`, `themeColor`).
- **Verification Tooling & Docs**:
  - Add `scripts/check-brand.mjs` + root `"check:brand": "node scripts/check-brand.mjs"` script and wire into CI/build check.
  - Create `RENAME.md` documenting exact 1-file + env var rename steps, logo/favicon, domain/Search Console updates, and `pnpm check:brand`.

### Phase 2: Technical SEO
- **Server-First Public Architecture**:
  - Refactor public pages from top-level `'use client'` files into Server Component `page.tsx` wrappers exporting unique `metadata` (`<title>` <= 60 chars, `<meta description>` <= 160 chars, `alternates.canonical` from `SITE_CONFIG.siteUrl`, Open Graph & Twitter metadata) + small interactive `'use client'` child components where needed.
- **Canonical URLs & Env-Gated Redirect**:
  - Fix `metadataBase` and `openGraph.url` across all routes using `getSiteUrl()` / request origin helper.
  - Extend `apps/web/src/middleware.ts` matcher to handle production canonical host redirects **only** when `process.env.CANONICAL_REDIRECT === 'true'` and `process.env.NODE_ENV === 'production'` and host is not `localhost` / `127.0.0.1` / `VERCEL_ENV === 'preview'` and not an active white-label custom domain.
- **Dynamic `sitemap.ts` and `robots.ts`**:
  - Remove `/public/robots.txt`; add `apps/web/src/app/robots.ts` disallowing `/api/`, `/admin/`, `/dashboard/`, `/edit/`, `/history/`, `/onboarding/` and pointing to `${siteUrl}/sitemap.xml`.
  - Update `apps/web/src/app/sitemap.ts` to include `/`, `/features`, `/templates`, all `/templates/[slug]`, `/pricing`, `/faq`, `/blog`, all `/blog/[slug]`, `/tools/gst-calculator`, `/tools/invoice-number-generator`, `/about`, `/contact`, `/terms`, `/privacy`, `/refund-policy`, `/acceptable-use` — and exclude `/login`, `/signup`.
- **`noindex, nofollow`**:
  - Apply `robots: { index: false, follow: false }` via layouts/pages on `/login`, `/signup`, `/onboarding`, `/dashboard/**`, `/edit/**`, `/history`, `/admin/**`, `/embed`, `/share/**`.
- **Structured Data (JSON-LD) & Server-Rendered FAQ DOM**:
  - Add reusable `<JsonLd />` component emitting `WebApplication` / `SoftwareApplication` on `/`, `FAQPage` on `/` & `/faq`, `BreadcrumbList` on inner pages, and `Article` on `/blog/[slug]`.
  - Keep FAQ answers in the SSR HTML DOM (always rendered, visually expanded/collapsed with CSS/HTML `<details>` or `hidden` / height classes rather than conditional unmounting).
- **Performance Pass**:
  - Audit fonts (`Plus_Jakarta_Sans` `display: 'swap'`), dynamically lazy-load heavy below-the-fold or modal components (`ShareInvoiceModal`, `UpgradePlanModal`, preview modals), stabilize `/create` layout containers against CLS, and record before/after Lighthouse metrics (or Core Web Vitals/bundle audit).

### Phase 3: Original Rankable Content & Mini Tools
- **Human Review Flagging**: Document any tax/legal guidance requiring CA/lawyer verification in `docs/CONTENT_REVIEW.md`.
- **Template Landing Pages (`/templates/[slug]`)**:
  - Pre-render metadata & rich unique 400–600 word guides for every template in `TEMPLATES`: target audience, mandatory fields, worked numeric example, 3–4 FAQs (with FAQPage schema & CA disclaimer), sample preview, and CTA to `/create?template=<slug>`.
- **Blog Upgrade + 8 Original 700+ Word Guides**:
  - Store the 8 original practical posts cleanly in Markdown/MDX or structured typed content modules (`apps/web/src/content/blog/` + server loader) synced with `BlogApi`, SSR-rendered at `/blog` and `/blog/[slug]` with categories, reading time, author, date, CA disclaimer, and `Article` JSON-LD.
  - Cover all 8 specified topics:
    1. GST invoice format in India: mandatory fields explained
    2. CGST + SGST vs IGST: when each applies
    3. HSN and SAC codes in simple words
    4. Tax invoice vs proforma invoice vs estimate
    5. How to number your invoices (with sensible formats)
    6. How to add a UPI QR code to your invoice and get paid faster
    7. Freelancer invoice template and checklist for Indian freelancers
    8. Credit note vs debit note: when and how to issue
- **Free Mini Tools**:
  - `/tools/gst-calculator`: GST exclusive/inclusive calculator with CGST+SGST vs IGST split, HSN reference notes, explanatory text section, FAQs, and CTA into `/create`.
  - `/tools/invoice-number-generator`: Sequential format builder (`INV-FY-001`, `/`, prefixes, FY rollover helper), validation against CGST Sec 31 character rules (16-char max, `A-Z0-9/-`), explanatory text section, and link to `/create`.
- **`/create` Explanatory Content Section**:
  - Add collapsible/clean below-the-tool guide explaining how the generator works, supported tax rules, browser vs share-link storage, limitations (no IRN/GSTR filing), and FAQs without shifting the editor viewport.

### Phase 4: Trust & Legal Pages
- Update `/about`, `/contact`, `/terms`, `/privacy` cleanly using `SITE_CONFIG` (`legalEntityName`, `address`, `supportEmail`).
- Add **`/refund-policy`** and **`/acceptable-use`** (prohibiting fraudulent/fake/misleading invoices, including a prominent "Report abuse" `mailto:`/link to `/contact?subject=Abuse%20Report`). Link all legal/trust pages from `PublicFooter`, which displays `legalEntityName` from config.
- Update `/privacy` to cover: data collected and why (anonymous local IndexedDB vs guest share snapshot vs workspace sync), essential cookies (`invoxa_*`/session cookies), gated analytics, toggleable Google AdSense disclosure shown only when `adsConfig.enabled` is true, retention & deletion process, anonymous handling, India DPDP Act 2023 summary + Grievance Officer / `TODO_OWNER` details.
- Replace all exaggerated compliance/verified claims (`100% Tax Compliant`, `verified PDF`, `150+ Currencies`, `Verified Digital Copy`) across `/`, `/blog`, `/templates`, `/create`, `/share/[token]` with an accurate disclaimer: the tool assists calculation and formatting, does not generate NIC e-Invoice IRNs or file GST returns, and users should verify filings with a qualified CA/tax advisor.

### Phase 5: Pricing & Funnel Clarity
- Centralize pricing metadata & feature flags in `apps/web/src/config/plans.ts` (`ENABLE_ANNUAL_BILLING = false`, `ENABLE_LOW_TIER_STARTER = false`), syncing `/`, `/pricing`, and `/faq` with identical plan names and existing prices (INR 0 Free, INR 799/mo Professional, INR 2,499/mo Enterprise).
- Clarify exact free-limit behavior in UI: anonymous use creates/downloads PDFs with free templates + watermark without workspace sign-in (locally saved in browser), whereas signed-in Free workspaces track up to 7 saved documents per workspace across document types.
- Build lightweight consent-gated analytics wrapper (`apps/web/src/lib/analytics.ts`, supporting GA4 or Plausible via env vars `NEXT_PUBLIC_ANALYTICS_PROVIDER`, `NEXT_PUBLIC_ANALYTICS_ID`) tracking: `create_start`, `pdf_download`, `share_click`, `signup_start`, `signup_complete`, `upgrade_click`.
- Add rate limiting (`isRateLimited`) across remaining public API routes (`/api/calculate`, `/api/share/guest`, `/api/share`, `/api/platform/*`) plus signup bot-protection hooks (honeypot + timing/validation on `/signup` & `/api/workspaces/register`).
- Make "Made with `{brandName}`" link on free PDFs & `/share/[token]` config-driven and disabled for paid plans.

### Phase 6: AdSense Readiness (Built, Disabled by Default)
- Env gates: `NEXT_PUBLIC_ADSENSE_CLIENT_ID` and `NEXT_PUBLIC_ADS_ENABLED` (default off; render nothing and load zero external script if either is missing/false).
- Build `<AdSlot />` (`apps/web/src/components/ads/ad-slot.tsx`) with reserved height (`min-h`), manual slots only (no Auto ads), printing suppression (`@media print { .ad-slot { display: none !important; } }`), strictly gated to: `!isPaidPlan && hasAdConsent && isAdAllowedRoute`.
- Allowed routes only: `/blog`, `/blog/[slug]`, `/templates/[slug]`, `/tools/*`, `/faq`, and 1 below-the-fold slot on `/create` away from Download/Generate buttons. Strictly excluded on `/login`, `/signup`, `/dashboard/**`, `/edit/**`, `/pricing`, `/billing`, `/share/**`, invoice preview, PDF export, print sheet, and paid plans.
- Serve `/ads.txt` dynamically from `apps/web/src/app/ads.txt/route.ts` using env vars, emitting a commented placeholder when unset.
- Build cookie consent banner (`accept` / `reject` / `manage`) gating ads and analytics, plus prominent code/docs TODO noting EEA/UK Google-certified CMP requirement before serving EEA/UK traffic. Do **not** add blocking strict CSP headers (if added, report-only only).

### Phase 7: Final Verification & Handoff
- Run `pnpm check:brand`, `pnpm -r build`, `pnpm -r typecheck`, `pnpm lint`, `pnpm -r test`.
- Smoke check main flows in browser / Playwright (anonymous `/create`, PDF download, `/signup`, `/login`, `/pricing`, console errors = 0).
- Inspect rendered `/sitemap.xml`, `/robots.txt`, `/ads.txt`, canonical tags, JSON-LD, and confirm zero AdSense script requests when disabled.
- Write `docs/OWNER_TODO.md` consolidating all owner-only manual actions.
