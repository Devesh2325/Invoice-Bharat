# Owner Launch & Operations Checklist (`OWNER_TODO`)

Everything in the codebase is rename-ready, SEO-hardened, legally disclosed with clear boundaries, and ad-ready with monetization **disabled by default**. The items below cannot be automated cleanly and require owner action before public commercial launch.

---

## 1. Brand Selection, Trademark & Rename Execution
- [ ] **Trademark clearance**: Run trademark and domain availability searches in India (IP India Public Search) and target jurisdictions before settling on your final brand name.
- [ ] **Execute single-source rename**: Follow [`RENAME.md`](../RENAME.md) cleanly:
  - Update the default brand fallback in `packages/core/src/config/site.ts` (re-exported by `apps/web/src/config/site.ts`) or set `NEXT_PUBLIC_BRAND_NAME` in Vercel.
  - Replace custom SVG/favicon/wordmark assets if desired (or keep the dynamic wordmark driven by `siteConfig.brandName`).
  - Run `pnpm check:brand` locally and confirm **0 leaks** before deploying.

## 2. Custom Domain, DNS & Canonical Host Redirect
- [ ] **Purchase & attach custom domain in Vercel**: Add your primary apex/www domain in the Vercel project Domains dashboard and remove reliance on the temporary `*.vercel.app` host.
- [ ] **Set canonical environment variables (Production only)**:
  - `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`
  - `NEXT_PUBLIC_APP_URL=https://yourdomain.com`
  - `CANONICAL_REDIRECT=true` (keep `false` or unset in local `.env.local` and Vercel Preview environments).

## 3. Fill Required Legal & Contact Details
Set these environment variables in Vercel Production. Until you do, pages leave the detail out: the brand name stands in for the company name, and the contact form for the support email.
- [ ] `NEXT_PUBLIC_LEGAL_ENTITY_NAME` — Registered company/proprietorship/LLP name (displayed in footer, Terms, Privacy, Refund, and Acceptable Use policies).
- [ ] `NEXT_PUBLIC_SUPPORT_EMAIL` — Monitored support & abuse/grievance inbox (powers `/contact`, footer `mailto:`, and DPDP grievance disclosures).
- [ ] `NEXT_PUBLIC_BUSINESS_ADDRESS` — Registered postal address for legal notices, `/privacy`, `/terms`, `/refund-policy`, `/acceptable-use`, and `/contact`.
- [ ] **Social links**: Populate `SITE_CONFIG.social` (`x`, `linkedin`, `github`) in `packages/core/src/config/site.ts` once official brand accounts exist.
- [ ] **Refund Policy cooling-off window**: `apps/web/src/app/refund-policy/page.tsx` says requests for new subscriptions are reviewed one by one. Replace that with a fixed number of days once legal counsel has agreed one.
- [ ] **Password reset email**: Verify your domain in [Resend](https://resend.com), then set `RESEND_API_KEY` and `EMAIL_FROM_ADDRESS` (for example `no-reply@yourdomain.com`). "Forgot password" needs both.

## 4. Search Engines & Indexing Verification
- [ ] **Google Search Console**: Add your verified custom domain property (`sc-domain:yourdomain.com`), submit `https://yourdomain.com/sitemap.xml`, and inspect `/` plus `/create`, `/templates/in-gst`, `/blog`, and `/tools/gst-calculator`.
- [ ] **Bing Webmaster Tools**: Import from Search Console or verify your custom domain and submit `/sitemap.xml`.
- [ ] Confirm `/login`, `/signup`, `/dashboard`, `/history`, and share routes remain unindexed (`noindex, nofollow`).

## 5. Google AdSense & Consent Compliance (After Content Is Live)
- [ ] **Publish original content first**: Only apply for Google AdSense after your custom domain is live, Search Console shows healthy indexed pages, and legal/about/contact pages contain real company details.
- [ ] **Verify `ads.txt` & env vars**: Add your publisher ID (`NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX`) and create manual display ad units for `NEXT_PUBLIC_ADSENSE_SLOT_CONTENT` and `NEXT_PUBLIC_ADSENSE_SLOT_CREATE`.
- [ ] **EEA/UK CMP Requirement**: Look at `apps/web/src/components/privacy/cookie-consent-banner.tsx` (`TODO_OWNER`). Before enabling AdSense for traffic from the **EEA or UK**, integrate a Google-certified Consent Management Platform (CMP) supporting IAB TCF v2.2.
- [ ] **Turn ads on only when approved**: Set `NEXT_PUBLIC_ADS_ENABLED=true` in Vercel Production. Keep **Auto ads OFF** in AdSense so ads stay confined to manual `<AdSlot>` placements on `/blog`, `/blog/[slug]`, `/templates/[slug]`, `/tools/*`, `/faq`, and below the fold on `/create` (never inside login, pricing, dashboard, preview, or PDF output).

## 6. Analytics, Bot Protection & Feature Flags
- [ ] **Optional Consent-Gated Analytics**: Set `NEXT_PUBLIC_ANALYTICS_PROVIDER=ga4` + `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, or `plausible` + `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (remains off until user accepts analytics in consent banner).
- [ ] **Optional Cloudflare Turnstile on Signup**: Add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and server-only `TURNSTILE_SECRET_KEY` (honeypot + submit timing checks and per-IP rate limits are already active without keys).
- [ ] **Pricing Experiment Flags**: Keep `NEXT_PUBLIC_FEATURE_ANNUAL_BILLING=false` and `NEXT_PUBLIC_FEATURE_STARTER_PLAN=false` until validated with users; keep `NEXT_PUBLIC_VIRAL_ATTRIBUTION=true` for free-tier `"Made with ..."` links.

## 7. Payment Gateway Onboarding & Checkout Activation
- [ ] **Payment processor KYC**: Complete merchant onboarding (Razorpay / Stripe / Cashfree) for live recurring INR billing (`₹799` Pro / `₹2,499` Enterprise in `apps/web/src/config/plans.ts` & `packages/core/src/config/app-config.ts`).
- [ ] **Webhook verification & GST receipts**: Wire verified webhook signature validation before replacing manual upgrade request flows on `/dashboard/billing` and `/pricing`, and align invoice receipts with your GSTIN if registered.

## 8. Professional Tax (CA) & Legal Review
- [ ] **Chartered Accountant / Tax Advisor review**: Complete every checkbox in [`docs/CONTENT_REVIEW.md`](./CONTENT_REVIEW.md) covering all 8 blog guides, 18 template guides, `/tools/gst-calculator`, `/tools/invoice-number-generator`, and `/create` tax disclosures.
- [ ] **Legal Counsel review**: Have counsel review `/privacy` (India DPDP Act 2023 + AdSense disclosures), `/terms`, `/refund-policy`, and `/acceptable-use` (including abuse takedown handling SLA).
