# Project guide

This repository is an invoicing SaaS for Indian GST and international tax. The active brand name and site URL are centralized in `packages/core/src/config/site.ts` (re-exported by `apps/web/src/config/site.ts`). See `RENAME.md` for future brand renames. It is a pnpm and Turborepo monorepo with a Next.js 14 web app and a separate Flutter mobile app.

**Trust the code over `README.md` and `docs/`.** Those files describe a Supabase and Row Level Security architecture that the app mostly does not use. See [Stale documentation](#stale-documentation).

## Commands

Run these from the repository root. Requires Node 20+ and pnpm 9.

| Task | Command |
| --- | --- |
| Start the web app on port 3000 | `pnpm dev` |
| Type-check the web app | `pnpm --filter web typecheck` |
| Run all unit tests | `pnpm -r test` (stops at the first failing package) |
| Test one package | `pnpm --filter @invoice/core test` |
| Run one test file | `pnpm --filter @invoice/core exec vitest run test/calculation.test.ts` |
| Run end-to-end tests | `pnpm --filter web test:e2e` |
| Build the web app | `pnpm --filter web build` |
| Create Appwrite collections | `pnpm setup:appwrite` |
| Run the mobile app | `flutter pub get`, then `flutter run`, in `apps/mobile_flutter` |

- **Always run typecheck separately.** `next.config.js` sets `ignoreBuildErrors` and `ignoreDuringBuilds`, so a passing build does not prove that types or lint are clean.

## Layout

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js App Router app with Tailwind and Radix UI |
| `apps/mobile_flutter` | Flutter app (MVVM) that calls Appwrite over REST; not in the pnpm build |
| `packages/core` | Calculations, document types and status rules, Zod schemas, numbering, currencies, `APP_CONFIG` |
| `packages/api` | Data access: `TenantApi`, `AdminApi`, `TeamApi`, blog, `AppwriteAdapter` |
| `packages/theme` | Invoice template registries and HTML rendering |
| `packages/ui` | `cn` helper and design tokens |
| `scripts` | Appwrite setup and data cleanup |
| `supabase` | SQL migrations for the older Supabase design |

Packages set `main` to `./src/index.ts` and Next transpiles them, so changes to `src` apply without a build. The `dist` folders are committed build output, so never edit them by hand. Turbo's `build`, `test`, `typecheck` and `lint` tasks rebuild dependencies first, which can leave `dist` changes in your working tree.

## Architecture

### The web app runs in the browser

Only admin sign-in runs on the server: `/api/admin/login` and `/api/admin/logout` issue a signed httpOnly cookie, and `src/middleware.ts` guards `/admin`. They need `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in `apps/web/.env.local`. Everything else, including customer sign-in and plan limits, runs client-side, so **a check there is a UI rule, not a security boundary**.

### Storage

`TenantApi` in `packages/api/src/index.ts` picks a backend per call, and methods do not all behave the same way:

1. **Appwrite**, if `NEXT_PUBLIC_APPWRITE_PROJECT_ID` is set.
2. **Supabase**, if its URL and anon key are set. This path is partial and largely legacy.
3. **`localStorage`**, under `billcraft_*` keys, plus an in-memory store for tests and SSR.

Separately, `apps/web/src/lib/storage/indexed-db.ts` keeps documents in IndexedDB. The document builder saves there first, then calls `TenantApi.saveDocument` when a tenant is active.

| Data or operation | Where it is written |
| --- | --- |
| Create or update tenants, parties, products, brand settings | Appwrite and `localStorage` |
| Documents | Appwrite if configured, plus `localStorage` when Supabase is not configured |
| `recordPayment`, `removePayment`, `recordRefund`, `updateDocumentStatus` | `localStorage` only |
| The customer on a saved document | Added to the customer list by `saveDocument`, unless one with the same details exists |
| `importPartiesBatch`, `deleteTenant` | `localStorage` only |
| Enquiries, plan settings, workspace plan, status and branding | The server (see [Shared platform data](#shared-platform-data)) |
| Template availability, audit logs, blog, members and invites | `localStorage` only, so these admin changes only affect the admin's own browser |

Appwrite stores each record as a few indexed attributes plus the full object as a JSON string in `data`. `AppwriteAdapter` catches most errors, logs them and returns `null`, so a failed write can look like a success.

### Shared platform data

Enquiries, plan settings and the workspace directory must be the same for everyone, so they live on the server rather than in browser storage: `lib/server/platform-store.ts`, used by `app/api/inquiries`, `app/api/platform`, `app/api/workspaces` and `app/api/admin/*`.

- **Storage:** MongoDB through `MONGODB_URI`, in the `platform_records` collection. `MONGODB_DB` picks the database (defaults from `SITE_CONFIG.internal.mongoDatabase`, so set a separate DB locally). If that isn't set it can use Appwrite through `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_DATABASE_ID` and `APPWRITE_API_KEY`, set up with `pnpm setup:platform`. With neither, it uses `apps/web/.data/platform-store.json` in development and returns 503 in production, so pages can say it isn't connected.
- **Env names:** setting `NEXT_PUBLIC_APPWRITE_*` on the site would also switch `TenantApi` to Appwrite in every browser, so don't.
- **Admin routes:** middleware only guards `/admin` pages, so every `/api/admin/*` route must call `isAdminRequest` itself (except login and logout).
- **Plans:** `applyPlanOverrides` updates `PLANS` and `APP_CONFIG.plans` in place. `PlatformProvider` loads the settings, and components that show plan values call `usePlatformPlans()` to re-render.
- **Workspaces:** signup registers the account and `/api/workspaces/login` signs owners in from any browser with a signed httpOnly cookie. `PlatformProvider` copies plan and branding into browser storage through `applyWorkspaceConfig`. The server's plan always wins, and the billing page only sends a request to the admin inbox.
- **Workspace data:** `lib/platform/data-sync.ts` compares invoices, customers, products, brand, tenant details and team lists in browser storage with what was last synced, and exchanges the differences through `/api/workspaces/[id]/data`. Pages keep reading browser storage. If a record changed on two devices, the last to sync wins. The blank settings made at first sign-in on a new device are marked as already synced (`markSettingsAsSynced`), so they can't replace the saved currency and business details. Every route under `/api/workspaces/[id]` that returns private data must call `canAccessWorkspace`.
- **Forgot password:** `/forgot-password` emails a link through Resend (`lib/server/email.ts`), which needs `RESEND_API_KEY` and `EMAIL_FROM_ADDRESS`. Without them the API returns 503 and the page asks people to get in touch. The link lasts 60 minutes and is signed with the current password hash, so it works once.
- **Share links:** new links are signed (`sv1.` tokens from `/api/workspaces/[id]/share`) and read through `/api/share`, so they open on any device. Older unsigned links only work in the browser holding the invoice.
- **Other admin content:** the blog, hidden templates, generator columns and audit log are also on the server. Admin API routes record their own changes with `writeAudit`.
- **Custom domains:** a white-label workspace can have `branding.customDomain`. On that host, `useHostBrand` applies the brand and sales pages redirect to `/login`. Each domain must also be added in Vercel and DNS.
- **White-label:** branding is stored in `billcraft_tenant_brand`, which is what `getBrandSettings` reads.

### Auth and tenancy

- `apps/web/src/lib/auth/tenant-context.tsx` provides `useTenant()`. It reads the user from `billcraft_current_user` and the workspace from `billcraft_active_tenant_id`.
- After changing auth state, dispatch the `billcraft-auth-updated` window event. `updateUser` dispatches `billcraft-auth-changed` instead, and nothing listens for that.
- `TenantLayout` redirects dashboard visitors without a user. Customer accounts live in `billcraft_registered_users` with hashed passwords (`src/lib/auth/password.ts`), so an account only exists in the browser that created it.
- Every tenant-owned read or write takes a `tenantId`. Keep that scoping, and throw `TenantAccessDeniedError` for cross-tenant access. `packages/api/test/security.test.ts` covers this.

### Plans

- Limits are enforced in `TenantApi.saveDocument`, which throws `PlanLimitReachedError`. The builder catches it and opens the upgrade modal.
- The trial limit counts every saved document of any type, and never resets. Show it with `TenantApi.getTenantUsage`, the same count that `saveDocument` enforces.
- Use `FREE_TEMPLATE_COUNT` and `TOTAL_TEMPLATE_COUNT` from `apps/web/src/config/plans.ts` for template counts.
- Plan data exists in two places: `APP_CONFIG.plans` in `core/src/config/app-config.ts` and `PLANS` in `core/src/types/team.ts`. Update both when plans change.

### Money and document rules

- **All totals come from `calculateDocument`** in `core/src/calculations/financial-engine.ts`, which uses `decimal.js`. Do not recalculate them with floats in the UI.
- **Order:** line gross, line discount, line tax, proportional document discount, tax recalculated per rate, shipping and charges, optional round-off.
- **GST split:** INR only. Different sender and client states give IGST; otherwise tax splits into CGST and SGST.
- **Precision:** comes from the currency config (JPY 0, KWD 3, most others 2) unless `decimalPrecision` overrides it.
- **Balance:** `balanceDue` is `grandTotal - amountPaid`. Refunds are tracked separately and do not raise it.
- **Payments:** the payment entries decide `amountPaid`, not the saved summary. `withRecordedAmounts` in `core/src/calculations/document-records.ts` applies this whenever documents are read.
- **Totals across documents:** use `totalsByCurrency`, and show one amount per currency with `CurrencyAmounts`. Never add different currencies together. Drafts and cancelled documents don't count, and credit notes are taken off.
- **Paid documents** can't be deleted: `TenantApi` throws `PaidDocumentError`. They are cancelled, or corrected with `createCreditNote`.
- **Stock** comes off once, when an invoice or receipt is first paid. `stockDeducted` on the saved document records that, and later saves only move the difference in quantity.
- **Before a save, print, download or share,** call `checkDocumentIsReady`. The rules are in `findDocumentProblems` in core: empty names, quantities and prices, wrong GSTINs, emails and phone numbers, negative charges, discounts above the amount and overpayment. Each problem names its field, and the canvas shows it there. Only "Save as draft" allows an unfinished document.
- **Extra discount:** `calculateDocument` shares it across the lines, so `lineTaxable`, `taxAmount` and `lineTotal` are after it and add up to the summary. Print lines through `getLineAmounts`, which also handles documents saved before that. `lineNet` is before it.
- **CGST and SGST** are each worked out at half the rate, so they are always equal.
- **Recording a payment:** check it with `getPaymentAmountError`. It can't be more than the balance.
- **Refunds** print as Amount paid, Refunded and Net paid.
- **Document numbers:** the builder refuses a number another document of the same type already uses (`findDuplicateNumber`). GST's 16 characters and allowed symbols only show a warning (`getGstNumberWarning`).
- **Terms and due date** follow each other through `payment-terms.ts`.
- **Changing currency** goes through `switchCurrencyFields` in `apps/web/src/lib/document`, which clears another country's tax details and brings them back on return.
- **Tax ID names** come from `getTaxIdLabel` for each party, and words such as "Valid until" from `getDocumentLabels` in the theme package.
- **Sharing:** no link is made and nothing is uploaded until the person presses Create link. Message texts are in `share-message.ts`.
- **GST:** rates are in `GST_RATES` (0, 5, 18 and 40, plus a custom rate) and GSTIN checks are in `validateGstin`, both in `core/src/types/india-gst.ts`. When the client's state is missing, ask for it instead of guessing.
- **Status:** stored status passes through `computeEffectiveInvoiceStatus`, which turns `finalized` and `sent` into `pending` and derives `paid`, `overdue` and `refunded`. Allowed transitions are in `isValidStatusTransition`.
- **Tax defaults:** `getCurrencyTaxProfile` holds tax labels, default rates and default templates per currency.

### Templates

- `packages/theme/src/templates.ts`: the `TEMPLATES` people can choose, in three categories. Each one must be a different design.
- `TEMPLATE_CURRENCIES` in `core/src/config/app-config.ts` ties each country's design to its currency. Choosing the design switches the currency, and changing the currency swaps a design from another country (`templateForCurrency`). Tax labels and the Indian state list follow the currency, so this is what stops them mixing. Add new country templates there too.
- `packages/theme/src/invoice-templates.ts`: `INVOICE_TEMPLATES`, the designs rendered to print-ready HTML. It also keeps retired designs (`za-vat`, `nz-gst`, `mx-iva`) so saved invoices still render. Don't remove a design that saved invoices may use.
- `core/src/config/app-config.ts`: `FREE_TEMPLATE_IDS`, plus `LEGACY_TEMPLATE_IDS` and `resolveTemplateId`, which map old IDs such as `cleartax_gst` to current ones. Every lookup goes through `resolveTemplateId`.
- `TEMPLATE_DOCUMENT_TYPES` links the special document templates to a document type, so a credit note design can't print on a tax invoice.
- Every currency's default template must be free, or free users can't save in that currency. `packages/theme/test/theme.test.ts` checks this.

### Navigation and backgrounds

- `app/dashboard/layout.tsx` renders `TenantLayout` for every dashboard page, so pages must not wrap themselves in it again. `app/dashboard/loading.tsx` shows while a page loads.
- `NavigationProgress` in the root layout shows a bar on every internal link click.
- The first visit to a page is slow on `pnpm dev` (3 to 5 seconds) because it compiles on demand. Judge speed with `pnpm --filter web build` and `next start`, where menu clicks take about 100 to 400ms.
- The site-wide gradient is `body::before` in `globals.css`. Page roots must not set a solid background, or they hide it.

### Main UI files

The generator is one column with no side panel: `invoice-options-bar.tsx` (currency, template, colour, payment details) above `inline-document-canvas.tsx`, where fields are edited directly on the invoice paper. A Preview button swaps the canvas for `DocumentPreview`. `document-builder.tsx` holds the state, saving and payment dialogs. The `/create` and `/edit/[id]` pages are thin wrappers around `DocumentBuilder`.

Downloads are PDF and PNG (`lib/pdf/export-pdf.ts`, captured from the hidden print sheet) and Excel and CSV (`lib/export/export-document.ts`, built from `DocumentModel`). Excel holds the engine's values, not formulas.

**Invoice output must use the engine's numbers.** `mapCanonicalDocumentToTemplateInv` passes `calculatedTotals` and per-line `calculated` values to the templates. Never let a template recompute a real document's totals: it once ignored discounts and shipping, so invoices showed the wrong amount. Check print changes by viewing the printed image, because `.print-only-sheet` can be present in the page and still print blank.

### Countries

The product is for any country, not only India. New visitors and new workspaces start in `detectCurrency` (from the time zone, then the browser language, then USD). Show India-only things (GSTIN, state list, CGST/SGST/IGST, HSN, UPI) only when `getCurrencyTaxProfile(currency)` says so, and keep public copy country-neutral.

The line items table has no sideways scroll. `.line-items` in `globals.css` uses fixed column widths, and a container query turns each line into a small card when the table is too narrow. When you add a column, add its `data-label` and check that all columns still fit.

### Language

Pages are written in English, and people can switch to Hindi, Spanish, French, German, Arabic or Japanese. The list is in `lib/i18n/languages.ts`. `lib/i18n/dom-translator.ts` swaps visible text for the entries in `locales/<code>-phrases.json`, which only downloads when someone chooses that language. A dropped download is retried, and the page changes only once the words have arrived, so it never shows two languages at once.

When you add interface text, add it to every `*-phrases.json`, or it stays in English. `test/dom-translator.test.ts` fails for text in the markup that has no Hindi, and when the other languages don't have the same keys as Hindi. A `#` in a key matches any value and `$1` places it in the translation. For counts use `{n}`, which only matches numbers, so a customer or product name can't be mistaken for one. In JSX, text and a value after it are separate pieces, so `Refund #{n}` needs the key `Refund #` with a translation that also ends in `#`.

Arabic runs right to left, and `globals.css` turns the `dir="ltr"` that Radix adds around. Put codes such as `INV-` in a `<bdi dir="ltr">`, which it leaves alone. Use `ms`, `me`, `ps`, `pe`, `start`, `end`, `text-start` and `text-end` classes instead of left and right ones. German and French words are long, so check buttons and headers at 320px. `alert` and `confirm` messages are translated too. Don't add Google's website translator: it was retired in 2026, it breaks React pages, and it would send customers' invoices to Google. Anything inside `translate="no"` is skipped: the invoice canvas, preview and print sheet use that, because invoices go to customers and must not follow the screen language. Admin pages, legal pages, the blog and messages sent to customers are English only.

### Embedding

Other sites add the editor with `/embed.js` (`src/app/embed.js/route.ts`), which frames `/embed`. The guide is `/dashboard/developers` ("Integration Docs"), shown only on plans where `canUseIntegrationDocs` is true, with samples per code stack in `lib/integration/stacks.ts`. `/integrations` and `/white-label` are the public pages that sell these features, and `/integrations/demo` shows the real editor inside a made-up app. Access is enforced by embed keys (`lib/server/embed-keys.ts`): middleware sets `frame-ancestors` on `/embed` to the websites approved for a valid key on a plan with integrations, and to `'self'` otherwise, so browsers refuse to show it elsewhere. `DocumentBuilder` with the `embed` prop ignores the visitor's workspace and doesn't save locally. Invoice data is only posted to the origin that sent `invoice:init`. The message names and prefill schema are in `core/src/embed`. Prefills can't set totals or unlock paid templates. There's no REST API.

## Conventions

- Only promise features the app has. The list in `plan-badge.tsx` comes from the plan's own settings, and `funnel-security.test.ts` rejects known false claims in the plan cards. There are no automatic reminders, webhooks or e-way bills.
- Import shared code from `@invoice/*`, and web app code through the `@/` alias.
- Take the product name from `APP_CONFIG.brandName`; do not hard-code it.
- `siteConfig.supportEmail` and `siteConfig.address` are empty until the owner sets them. Use `SupportContact`, and leave out the address when it's blank.
- Keep the `billcraft_` storage keys and event names. Renaming them orphans existing users' browser data.
- Add new domain types and calculations to `packages/core`, and test them there.
- Run Next from `apps/web`, which only loads env files from that folder. A root `.env.local` reaches `pnpm setup:appwrite` but not the web app, so copy values to `apps/web/.env.local`.
- Never put real credentials in code, `.env.example`, or this file.

## Known issues

Found by reading the code. Confirm each one before relying on it or fixing it.

### Security

- A previous super admin password remains in git history and must be treated as public.
- Only workspace owners can sign in on the server. Team members and invites sync as records, but members have no sign-in of their own and no invitation email is sent. The Team page says so.
- Template and document limits are checked in the browser, so a technical user could get past them locally. The plan itself, integrations and white-label are decided by the server.
- Admin login lockout is held in memory per server instance, so it resets on restart and isn't shared between instances.
- `scripts/setup-appwrite.ts` gives collections and the storage bucket read and write access for `Role.any()`, so tenant data is not isolated at the server.
- Older share links are unsigned base64 of `tenantId:docId`, but only open in a browser that already holds the invoice.

### Data correctness

- Payments and refunds are not written to Appwrite. With Appwrite on, they can fail or disappear on reload, because reads come from Appwrite.
- Refund entries can't be removed, and a payment can't be removed if the refunds would then be more than the payments left.
- Cancelling a paid invoice, or making a credit note for it, doesn't put its items back in stock.

### Mobile

`AppConstants` hard-codes the Appwrite project ID and tenant ID, and requests carry no user session. The app has its own calculation code and document type list, so changes in `packages/core` do not reach it.

## Stale documentation

| The docs say | The code does |
| --- | --- |
| Supabase with Row Level Security is the backend | Appwrite and `localStorage`; Supabase is partial |
| The product uses a single brand string | Brand/site config lives in `packages/core/src/config/site.ts` and `SITE_CONFIG` |
| 8 templates | 18 to choose from in `TEMPLATES`, 21 designs in `INVOICE_TEMPLATES` |
| Native mobile is deferred | `apps/mobile_flutter` exists |
| The env reference is complete | Appwrite and super admin variables are missing from it |
| TanStack Query and react-hook-form are in use | Both are dependencies, but no web source file imports them |
