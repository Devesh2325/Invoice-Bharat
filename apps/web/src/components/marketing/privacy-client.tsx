'use client';

import React from 'react';
import Link from 'next/link';
import { siteConfig, isTodoPlaceholder } from '@/config/site';
import { isAdsEnabled } from '@/config/ads';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { Button } from '@/components/ui/button';
import { FilePlus } from 'lucide-react';

export default function PrivacyClient() {
  const adsActive = isAdsEnabled();

  return (
    <div className="min-h-screen text-foreground flex flex-col font-sans">
      <PublicHeader />

      <main className="w-full min-w-0 max-w-3xl mx-auto px-4 sm:px-8 py-16 space-y-8 text-sm text-foreground/90 leading-relaxed flex-1">
        <div className="space-y-2 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold text-foreground">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">
            Effective Date: April 1, 2026 &bull; Operated by {siteConfig.legalEntityName}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">1. Anonymous Usage &amp; Local Browser Storage</h2>
          <p>
            You can create, preview, and download invoices in {siteConfig.brandName} without signing up or creating an account. When you create invoices without signing in:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Local device storage:</strong> Your saved invoice drafts, customer entries, and recent sender preferences are stored locally in your browser (`IndexedDB` and `localStorage`) so only that browser retains them.
            </li>
            <li>
              <strong className="text-foreground">In-browser PDF &amp; UPI QR generation:</strong> PDF export captures your rendered invoice locally, and UPI QR codes are encoded directly in your browser using your entered UPI VPA and payee details.
            </li>
            <li>
              <strong className="text-foreground">Optional Guest Share Links:</strong> If you explicitly click <em>Share Link</em> while using the tool anonymously, that specific invoice snapshot is sent to `/api/share/guest` and persisted so anyone holding the generated share link can view or download it. Do not share confidential information via public links.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">2. Account &amp; Workspace Data We Collect</h2>
          <p>
            If you choose to register a workspace account, subscribe to a plan, or submit a support inquiry, we collect only the information needed to provide the service:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
            <li><strong className="text-foreground">Account &amp; Workspace Info:</strong> Full name, business name, work email address, encrypted password hash, business address, GSTIN/Tax ID, and optional logo or payment display settings you upload.</li>
            <li><strong className="text-foreground">Saved Workspace Records:</strong> Customers, catalog products, invoices, payment records, and team member invitations stored in your tenant workspace so you can access them across devices.</li>
            <li><strong className="text-foreground">Support &amp; Plan Requests:</strong> Messages sent via our <Link href="/contact" className="text-primary underline">Contact form</Link> or plan change inquiries.</li>
            <li><strong className="text-foreground">Basic Security &amp; Operational Logs:</strong> IP-based rate-limit counters and request metadata used solely to prevent spam, abuse, and unauthorized access.</li>
          </ul>
          <p>We do not sell your personal information or your invoice data to data brokers.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">3. Cookies &amp; Session Storage</h2>
          <p>
            We use essential first-party HTTP-only cookies (such as workspace session cookies) to keep signed-in users authenticated securely, plus local preferences for light/dark theme, interface language, and cookie consent choices. Non-essential cookies remain disabled unless you opt in via our cookie preferences banner.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">4. Analytics</h2>
          <p>
            Product usage analytics (measuring anonymous page events such as generator starts, PDF downloads, share clicks, and plan inquiries) load only when explicitly configured and permitted under your consent preferences. No analytics script collects raw invoice line-item pricing or bank account numbers.
          </p>
        </section>

        {adsActive && (
          <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-5">
            <h2 className="text-base font-bold text-foreground">5. Third-Party Advertising (Google AdSense)</h2>
            <p>
              When advertising is enabled on public educational pages for free or anonymous visitors, third-party vendors including Google may use cookies or web beacons to serve ads based on a visitor&apos;s prior visits to this website or other sites across the web.
            </p>
            <p>
              Ads are strictly omitted from login, signup, workspace dashboards, saved invoices, billing screens, and downloaded PDFs. Visitors can opt out of personalized advertising by managing their consent settings or visiting Google Ad Settings, and EEA/UK visitors require a certified consent mechanism prior to personalized ad delivery.
            </p>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">{adsActive ? '6.' : '5.'} Payments &amp; UPI Transfers</h2>
          <p>
            {siteConfig.brandName} formats payment instructions and UPI QR codes on your invoices, but does not process, hold, or intermediate funds between you and your customers. Bank wires and UPI settlements travel directly between the buyer&apos;s bank and your specified bank account.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">{adsActive ? '7.' : '6.'} Data Retention, Deletion &amp; India DPDP Act Rights</h2>
          <p>
            We retain workspace records for as long as your workspace account remains active or as necessary to fulfill support inquiries and statutory recordkeeping obligations. Consistent with applicable data protection principles—including India&apos;s Digital Personal Data Protection (DPDP) Act—you may request access to your personal data, ask for corrections, withdraw optional consent, or request permanent account and workspace deletion.
          </p>
          <p>
            To delete anonymous local drafts on your device, simply clear your browser&apos;s site data or remove individual documents from your local history. For cloud workspace erasure requests, email{' '}
            {isTodoPlaceholder(siteConfig.supportEmail) ? (
              <span>{siteConfig.supportEmail}</span>
            ) : (
              <a href={`mailto:${siteConfig.supportEmail}`} className="text-primary underline">
                {siteConfig.supportEmail}
              </a>
            )}{' '}
            with your workspace email address.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">{adsActive ? '8.' : '7.'} Grievance Officer &amp; Contact Information</h2>
          <p>
            For privacy questions, DPDP grievance redressal, or data deletion requests, contact our Grievance / Privacy Support team:
          </p>
          <div className="rounded-lg border border-border bg-card p-4 space-y-1 text-xs sm:text-sm">
            <div><strong>Legal Entity:</strong> {siteConfig.legalEntityName}</div>
            <div><strong>Registered Address:</strong> {siteConfig.address}</div>
            <div>
              <strong>Grievance / Support Email:</strong>{' '}
              {isTodoPlaceholder(siteConfig.supportEmail) ? (
                <span>{siteConfig.supportEmail}</span>
              ) : (
                <a href={`mailto:${siteConfig.supportEmail}`} className="text-primary underline">
                  {siteConfig.supportEmail}
                </a>
              )}
            </div>
          </div>
        </section>

        <div className="p-8 rounded-xl bg-muted/40 border border-border text-center space-y-3">
          <p className="text-sm text-muted-foreground">Ready to create an invoice or review our policies?</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/create">
              <Button size="sm" className="font-bold text-sm bg-primary text-primary-foreground">
                <FilePlus className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" /> Start Free Invoicing
              </Button>
            </Link>
            <Link href="/terms">
              <Button variant="outline" size="sm" className="font-bold text-sm">
                Terms of Service
              </Button>
            </Link>
            <Link href="/acceptable-use">
              <Button variant="ghost" size="sm" className="font-bold text-sm">
                Acceptable Use Policy
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
