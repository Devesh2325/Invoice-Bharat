import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { siteConfig, isTodoPlaceholder } from '@/config/site';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema } from '@/lib/seo/schema';
import { Button } from '@/components/ui/button';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/acceptable-use',
    title: 'Acceptable Use & Anti-Fraud Policy',
    description: `Acceptable Use Policy for ${siteConfig.brandName}: prohibition against fake or fraudulent invoices, impersonation, and how to report abuse.`,
  });
}

export default function AcceptableUsePage() {
  const siteUrl = resolveRequestSiteUrl();
  const hasRealEmail = !isTodoPlaceholder(siteConfig.supportEmail);

  return (
    <div className="min-h-screen text-foreground flex flex-col font-sans">
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Acceptable Use', path: '/acceptable-use' },
        ])}
      />
      <PublicHeader />

      <main className="w-full min-w-0 max-w-3xl mx-auto px-4 sm:px-8 py-16 space-y-8 text-sm text-foreground/90 leading-relaxed flex-1">
        <div className="space-y-2 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold text-foreground">Acceptable Use Policy</h1>
          <p className="text-sm text-muted-foreground">
            Effective Date: April 1, 2026 &bull; {siteConfig.legalEntityName}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">1. Permitted Business &amp; Commercial Billing</h2>
          <p>
            {siteConfig.brandName} is built strictly for lawful invoicing, quotation, estimate, purchase order, receipt, credit note, and debit note preparation for legitimate commercial goods and services.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>2. Strictly Prohibited Activities (Fake or Fraudulent Invoices)</span>
          </h2>
          <p>You may NOT use {siteConfig.brandName} or any generated share link/PDF to:</p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>
              <strong className="text-foreground">Generate fake, forged, or fictitious invoices:</strong> Do not fabricate proof-of-purchase receipts, counterfeit warranty slips, inflated expense claims, circular/bogus GST billing without actual supply of goods or services, or false customs valuations.
            </li>
            <li>
              <strong className="text-foreground">Misuse Tax IDs or impersonate real companies:</strong> Never enter a third party&apos;s GSTIN, PAN, VAT number, UEN, ABN, brand logo, or legal name without written authorization.
            </li>
            <li>
              <strong className="text-foreground">Run payment phishing or UPI QR scams:</strong> Never send deceptive payment demands or misleading QR codes targeting victims who did not order goods or services.
            </li>
            <li>
              <strong className="text-foreground">Abuse automation or bypass limits:</strong> Automated scraping, credential stuffing, flooding public share/calculation APIs, or attempting unauthorized tenant access is strictly prohibited.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">3. Enforcement &amp; Link Revocation</h2>
          <p>
            Upon receiving an abuse report or identifying prohibited activity, {siteConfig.legalEntityName} reserves the right to immediately revoke shared invoice links, disable workspace access without notice, remove violating content, and cooperate with lawful regulatory or law-enforcement requests where required by law.
          </p>
        </section>

        <section
          id="report-abuse"
          className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-foreground">Report Abuse or Suspicious Invoices</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                If you received a suspicious, fraudulent, or unauthorized invoice link generated via {siteConfig.brandName}, please include the share URL or invoice number so our team can inspect and revoke access.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/contact?subject=Report%20Abuse">
              <Button size="sm" variant="destructive" className="font-bold">
                Report Abuse via Contact Form
              </Button>
            </Link>
            {hasRealEmail && (
              <a href={`mailto:${siteConfig.supportEmail}?subject=Abuse%20Report`}>
                <Button size="sm" variant="outline" className="font-semibold">
                  Email {siteConfig.supportEmail}
                </Button>
              </a>
            )}
          </div>
          {!hasRealEmail && (
            <p className="text-xs text-muted-foreground">
              Abuse email contact: {siteConfig.supportEmail}
            </p>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
