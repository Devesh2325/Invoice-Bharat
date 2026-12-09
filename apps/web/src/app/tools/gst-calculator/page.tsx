import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { GstCalculatorClient } from '@/components/tools/gst-calculator-client';
import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { AdSlot } from '@/components/ads/ad-slot';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema, buildFaqSchema, type FaqEntry } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/tools/gst-calculator',
    title: 'Free GST Calculator India',
    description:
      'Calculate GST exclusive and inclusive amounts instantly with automatic CGST + SGST and IGST splits for India.',
  });
}

const GST_TOOL_FAQS: FaqEntry[] = [
  {
    q: 'How is GST calculated when my quoted price is tax-exclusive?',
    a: 'Multiply the net taxable price by the GST rate percentage divided by 100 (`GST = Base × Rate / 100`), then add that GST to the net price. For example, ₹10,000 + 18% GST adds ₹1,800 GST for ₹11,800 total.',
  },
  {
    q: 'How do I remove GST from a GST-inclusive retail price?',
    a: 'Divide the gross price by `1 + (Rate / 100)` to extract the net taxable base, then subtract base from gross to get the GST component. For ₹11,800 inclusive of 18% GST, `11800 / 1.18 = ₹10,000` base and `₹1,800` GST.',
  },
  {
    q: 'When does GST split into CGST + SGST vs IGST?',
    a: 'When Supplier State and Place of Supply match, total GST splits evenly into 50% CGST and 50% SGST (or UTGST). When Supplier State differs from Place of Supply, 100% of the tax is billed as IGST.',
  },
  {
    q: 'Can I turn these numbers straight into a printable GST invoice?',
    a: 'Yes! Click Create GST Invoice Now to open the India GST invoice template free in the studio without creating an account.',
  },
];

export default function GstCalculatorPage() {
  const siteUrl = resolveRequestSiteUrl();

  return (
    <div className="min-h-screen flex flex-col text-foreground font-sans">
      <JsonLd
        data={[
          buildBreadcrumbSchema(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'GST Calculator', path: '/tools/gst-calculator' },
          ]),
          buildFaqSchema(GST_TOOL_FAQS),
        ]}
      />
      <PublicHeader />

      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-12 sm:py-16 space-y-14 flex-1">
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Free India GST Calculator
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Compute net taxable value, CGST + SGST or IGST tax splits, and final gross total for both GST-exclusive and GST-inclusive prices.
          </p>
        </header>

        <GstCalculatorClient />

        <section aria-labelledby="gst-formulas-heading" className="max-w-3xl mx-auto space-y-8 pt-4">
          <div className="space-y-3">
            <h2 id="gst-formulas-heading" className="text-2xl font-semibold tracking-tight text-foreground">
              GST Formulas &amp; How Calculation Works
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Businesses quote rates either <strong>excluding GST</strong> (common in B2B contracts and SaaS retainers) or <strong>including GST</strong> (common in consumer retail MRPs). Knowing both formulas prevents under-billing or short-charging tax.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-5 space-y-2">
              <h3 className="font-semibold text-foreground">Add GST (Tax-Exclusive)</h3>
              <p className="text-xs font-mono bg-muted rounded px-2.5 py-2 text-foreground">
                GST Amount = Base × (Rate ÷ 100)
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Example: ₹20,000 × 18% = ₹3,600 GST. Gross invoice payable = ₹23,600 (₹1,800 CGST + ₹1,800 SGST if intra-state).
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-2">
              <h3 className="font-semibold text-foreground">Remove GST (Tax-Inclusive)</h3>
              <p className="text-xs font-mono bg-muted rounded px-2.5 py-2 text-foreground">
                Base Value = Gross ÷ (1 + Rate ÷ 100)
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Example: ₹23,600 inclusive of 18% &rarr; ₹23,600 &divide; 1.18 = ₹20,000 taxable base, and ₹3,600 GST component.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Always verify applicable HSN/SAC tax slabs (`5%`, `12%`, `18%`, `28%`, or exempt) and reverse-charge notifications with your Chartered Accountant (CA) or tax advisor. Read our complete{' '}
              <Link href="/blog/cgst-sgst-vs-igst-when-each-applies" className="font-semibold underline">
                CGST + SGST vs IGST guide
              </Link>{' '}
              or try our{' '}
              <Link href="/tools/invoice-number-generator" className="font-semibold underline">
                Invoice Number Generator
              </Link>.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>
            <FaqAccordion items={GST_TOOL_FAQS} />
          </div>

          <AdSlot placement="tool-gst" />
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
