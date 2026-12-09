import React from 'react';
import Link from 'next/link';
import { siteConfig, isTodoPlaceholder } from '@/config/site';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { Button } from '@/components/ui/button';
import { ArrowRight, Calculator, FileCheck2, ShieldAlert } from 'lucide-react';

export default function AboutClient() {
  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <PublicHeader />

      <main className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 space-y-10 flex-1">
        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Invoicing should be the easy part
          </h1>
          <div className="space-y-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
            <p>
              {siteConfig.brandName} is operated by <strong className="text-foreground">{siteConfig.legalEntityName}</strong> so small businesses, freelancers, and agencies can prepare clear, well-structured invoices without wrestling with fragile spreadsheets.
            </p>
            <p>
              Enter your line items, tax rates, discounts, and currency—and the generator handles subtotal math, CGST/SGST or IGST tax splitting, currency decimal precision, and clean A4 PDF exports right in your browser.
            </p>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <Calculator className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>What the tool actually does</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Creates formatted invoices, estimates, purchase orders, credit notes, debit notes, proforma bills, and receipts; computes GST/VAT/sales tax arithmetic; encodes NPCI UPI QR codes in your browser; and exports A4 PDF, Excel (.xlsx), CSV, and PNG files.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <FileCheck2 className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>What happens to your drafts</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You can create and download invoices anonymously without creating an account; local drafts stay in your browser unless you explicitly create a share link. Signing up unlocks saved customers, products, team roles, and cloud workspace history.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-5 flex items-start gap-3 text-sm text-amber-950 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <div className="font-semibold">Honest Compliance Scope</div>
            <p className="leading-relaxed">
              {siteConfig.brandName} helps calculate and format your invoices, but does <strong>not</strong> file GSTR-1/GSTR-3B returns or connect to the NIC e-Invoice portal to generate IRNs. You remain responsible for verifying applicable tax rates, HSN/SAC codes, and regional filings with your Chartered Accountant (CA) or tax advisor.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-muted/30 p-5 text-sm text-muted-foreground space-y-2">
          <h2 className="font-semibold text-foreground">Operator &amp; Contact Information</h2>
          <p>
            <strong>Entity:</strong> {siteConfig.legalEntityName}
          </p>
          <p>
            <strong>Address:</strong> {siteConfig.address}
          </p>
          <p>
            <strong>Support Email:</strong>{' '}
            {isTodoPlaceholder(siteConfig.supportEmail) ? (
              <span>{siteConfig.supportEmail}</span>
            ) : (
              <a href={`mailto:${siteConfig.supportEmail}`} className="text-primary hover:underline">
                {siteConfig.supportEmail}
              </a>
            )}
          </p>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link href="/create">
            <Button size="lg" className="h-12 bg-primary px-6 text-base font-medium text-white hover:bg-primary-hover">
              Create an invoice <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/contact">
            <Button size="lg" variant="outline" className="h-12 px-6 text-base font-medium">
              Contact support
            </Button>
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
