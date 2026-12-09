import type { Metadata } from 'next';
import Link from 'next/link';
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
    path: '/refund-policy',
    title: 'Refund & Cancellation Policy',
    description: `Read the ${siteConfig.brandName} Refund and Cancellation Policy covering free plans, upgrades, and support requests.`,
  });
}

export default function RefundPolicyPage() {
  const siteUrl = resolveRequestSiteUrl();

  return (
    <div className="min-h-screen text-foreground flex flex-col font-sans">
      <JsonLd
        data={buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Refund Policy', path: '/refund-policy' },
        ])}
      />
      <PublicHeader />

      <main className="w-full min-w-0 max-w-3xl mx-auto px-4 sm:px-8 py-16 space-y-8 text-sm text-foreground/90 leading-relaxed flex-1">
        <div className="space-y-2 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold text-foreground">Refund &amp; Cancellation Policy</h1>
          <p className="text-sm text-muted-foreground">
            Effective Date: April 1, 2026 &bull; {siteConfig.legalEntityName}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">1. Free Usage &amp; Trial Evaluation</h2>
          <p>
            {siteConfig.brandName} lets every visitor generate, preview, and test invoices free of charge without entering a credit card. We strongly recommend testing calculations, PDF output, and templates prior to requesting a paid Professional or Enterprise workspace upgrade.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">2. Subscription Cancellations</h2>
          <p>
            You may request cancellation or plan downgrade at any time before your next billing renewal date by reaching out via our <Link href="/contact" className="text-primary underline">Contact page</Link> or emailing{' '}
            {isTodoPlaceholder(siteConfig.supportEmail) ? (
              <span>{siteConfig.supportEmail}</span>
            ) : (
              <a href={`mailto:${siteConfig.supportEmail}`} className="text-primary underline">
                {siteConfig.supportEmail}
              </a>
            )}. Paid features remain active through the end of the current paid period unless terminated earlier for policy violations.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">3. Refund Eligibility</h2>
          <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Duplicate charges or billing errors:</strong> Verified duplicate transactions or technical over-charges are eligible for a full refund back to the original payment method.
            </li>
            <li>
              <strong className="text-foreground">Newly activated paid subscriptions:</strong> TODO_OWNER — Confirm statutory cooling-off window and gateway settlement policy (for example, 7-day / 14-day review for unused paid workspace seats) with legal counsel before enabling automated checkout.
            </li>
            <li>
              <strong className="text-foreground">Policy-violating accounts:</strong> Accounts terminated for generating fraudulent documents under our <Link href="/acceptable-use" className="text-primary underline">Acceptable Use Policy</Link> are not eligible for refunds.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">4. How to Request a Refund</h2>
          <p>
            Send your workspace email address, payment reference/date, and reason to{' '}
            {isTodoPlaceholder(siteConfig.supportEmail) ? (
              <span>{siteConfig.supportEmail}</span>
            ) : (
              <a href={`mailto:${siteConfig.supportEmail}`} className="text-primary underline">
                {siteConfig.supportEmail}
              </a>
            )}{' '}
            or submit a ticket through our <Link href="/contact" className="text-primary underline">Contact form</Link>.
          </p>
          <p className="text-xs text-muted-foreground">
            Operator: {siteConfig.legalEntityName} &bull; {siteConfig.address}
          </p>
        </section>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link href="/pricing">
            <Button variant="outline" size="sm">View Plans &amp; Pricing</Button>
          </Link>
          <Link href="/contact">
            <Button size="sm">Contact Billing Support</Button>
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
