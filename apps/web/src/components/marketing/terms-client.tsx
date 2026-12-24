'use client';

import React from 'react';
import Link from 'next/link';
import { APP_CONFIG } from '@invoice/core';
import { siteConfig } from '@/config/site';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { Button } from '@/components/ui/button';
import { FilePlus } from 'lucide-react';

export default function TermsClient() {
  return (
    <div className="min-h-screen text-foreground flex flex-col font-sans">
      <PublicHeader />

      <main className="w-full min-w-0 max-w-3xl mx-auto px-4 sm:px-8 py-16 space-y-8 text-sm text-foreground/90 leading-relaxed flex-1">
        <div className="space-y-2 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold text-foreground">Terms of Service</h1>
          <p className="text-sm text-muted-foreground">
            Effective Date: April 1, 2026 &bull; Operated by {siteConfig.legalEntityName}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">1. Acceptance of Terms</h2>
          <p>
            By accessing or using {siteConfig.brandName} (operated by {[siteConfig.legalEntityName, siteConfig.address].filter(Boolean).join(', ')}), you agree to these Terms of Service, our <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>, <Link href="/acceptable-use" className="text-primary underline">Acceptable Use Policy</Link>, and <Link href="/refund-policy" className="text-primary underline">Refund Policy</Link>. If you do not agree, discontinue using the platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">2. Calculation Aid Disclaimer (No Tax or Legal Advice)</h2>
          <p>
            {siteConfig.brandName} provides software templates and arithmetic tools to help calculate totals, discounts, round-off, and common GST/VAT/sales tax formats. <strong>We do not provide accounting, tax, or legal advice</strong>, and {siteConfig.brandName} does <strong>not</strong> file GST returns (GSTR-1/GSTR-3B) or connect with the NIC e-Invoice IRP portal to issue Invoice Reference Numbers (IRNs).
          </p>
          <p>
            You are solely responsible for checking taxpayer identification numbers (`GSTIN`, `PAN`, `VAT ID`, `TRN`, `ABN`, `EIN`), HSN/SAC tariff codes, place-of-supply determinations, tax percentages, bank coordinates, and filing deadlines with a qualified Chartered Accountant (CA) or tax advisor.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">3. Free Usage, Workspace Plans &amp; Billing</h2>
          <p>
            Anonymous visitors can generate and download invoices right inside the browser free of charge (exported PDFs and shared links on free usage carry a {siteConfig.brandName} watermark). Signed-in free workspaces support up to {APP_CONFIG.trialInvoiceLimit} monthly saved workspace documents. Paid Professional and Enterprise workspaces unlock higher limits, additional templates, and watermark removal per our <Link href="/pricing" className="text-primary underline">Pricing page</Link> and <Link href="/refund-policy" className="text-primary underline">Refund Policy</Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">4. Acceptable Conduct &amp; Fraud Prevention</h2>
          <p>
            You must not use {siteConfig.brandName} to create fraudulent, fake, forged, or misleading invoices or payment links, as set out in our <Link href="/acceptable-use" className="text-primary underline">Acceptable Use Policy</Link>. We reserve the right to revoke shared links and suspend infringing workspaces immediately.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-foreground">5. Limitation of Liability &amp; Contact</h2>
          <p>
            {siteConfig.brandName} is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. Neither {siteConfig.brandName} nor {siteConfig.legalEntityName} shall be liable for indirect damages, tax penalties, audit assessments, or commercial disputes resulting from incorrect inputs or missing statutory checks. Contact {siteConfig.supportEmail} for legal notices or billing questions.
          </p>
        </section>

        <div className="p-8 rounded-xl bg-muted/40 border border-border text-center space-y-3">
          <p className="text-sm text-muted-foreground">Ready to generate your invoice?</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/create">
              <Button size="sm" className="font-bold text-sm bg-primary text-primary-foreground">
                <FilePlus className="w-3.5 h-3.5 me-1.5" aria-hidden="true" /> Start Free Invoicing
              </Button>
            </Link>
            <Link href="/refund-policy">
              <Button variant="outline" size="sm" className="font-bold text-sm">
                Refund Policy
              </Button>
            </Link>
            <Link href="/acceptable-use">
              <Button variant="ghost" size="sm" className="font-bold text-sm">
                Acceptable Use
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
