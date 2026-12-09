import React from 'react';
import Link from 'next/link';
import { Calculator, FileText, Hash, ShieldAlert } from 'lucide-react';
import { CURRENCIES } from '@invoice/core';
import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { AdSlot } from '@/components/ads/ad-slot';
import type { FaqEntry } from '@/lib/seo/schema';

export const CREATE_PAGE_FAQS: FaqEntry[] = [
  {
    q: 'Do I need to create an account before downloading an invoice PDF?',
    a: 'No. You can fill in seller details, client details, line items, taxes, and payment info right here and download PDF, Excel (.xlsx), CSV, PNG, or print without signing in.',
  },
  {
    q: 'Where are invoices stored when I use the generator without signing in?',
    a: 'Drafts you save without signing in stay locally in your own browser storage on this device, unless you explicitly click Share Link to create a shareable link snapshot.',
  },
  {
    q: 'Does the generator submit GST returns or generate NIC e-Invoice IRNs?',
    a: 'No. The tool formats invoices, computes line totals, taxes, discounts, and round-offs, and encodes browser UPI QR codes, but it does not file GSTR-1/GSTR-3B or call the NIC e-Invoice IRP portal.',
  },
  {
    q: 'How does India GST splitting work between CGST/SGST and IGST?',
    a: 'When currency is INR and both supplier and customer states are selected, matching states apply a 50/50 split of CGST and SGST, while differing states apply IGST.',
  },
];

export function CreateGuideSection() {
  const currencyCount = Object.keys(CURRENCIES).length;

  return (
    <section
      aria-labelledby="studio-guide-heading"
      className="no-print border-t border-border/80 bg-muted/20 py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="space-y-3">
          <h2 id="studio-guide-heading" className="text-2xl font-semibold tracking-tight text-foreground">
            How This Free Online Invoice Generator Works
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Pick any regional or style template from the options bar above, choose one of {currencyCount} supported currencies (`INR`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`, `JPY`, `SGD`, `AED`, `CHF`, `KWD`), fill in your seller and customer details on the paper canvas, and preview or download an A4 PDF immediately.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>1. Built-In Calculation &amp; Formatting Rules</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Every line item computes taxable amount after line-level discount, applies tax in either tax-exclusive or tax-inclusive mode, honors currency decimal places (`0` for JPY, `2` for INR/USD/EUR/GBP), and supports optional round-off, shipping, and partial payment balance tracking.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Calculator className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>2. Supported Regional Tax Workflows</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              In INR mode, selecting Supplier State and Place of Supply compares the two Indian states to switch between intra-state CGST + SGST and inter-state IGST automatically, alongside HSN/SAC codes and optional browser-encoded NPCI UPI QR codes. Regional layouts are also ready for UK VAT, EU VAT, US Sales Tax, Canada GST/HST, Australia GST, UAE VAT, Singapore GST, Switzerland VAT, and Japan Qualified Invoices.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Tax Notice:</strong> This tool assists with formatting, document numbering, and deterministic math. It does not file GST returns or generate NIC e-Invoice IRNs. Always verify statutory rates, HSN/SAC codes, and regional registration rules with your Chartered Accountant (CA) or tax advisor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <span className="font-semibold text-foreground">Helpful Free Tools:</span>
          <Link
            href="/tools/gst-calculator"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" /> Free GST Calculator
          </Link>
          <Link
            href="/tools/invoice-number-generator"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            <Hash className="h-3.5 w-3.5" aria-hidden="true" /> Invoice Number Generator
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            GST &amp; Invoicing Guides
          </Link>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Quick Questions About the Studio</h3>
          <FaqAccordion items={CREATE_PAGE_FAQS} />
        </div>

        <AdSlot placement="create-guide" />
      </div>
    </section>
  );
}
