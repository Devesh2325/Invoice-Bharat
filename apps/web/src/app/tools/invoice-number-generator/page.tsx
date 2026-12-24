import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { InvoiceNumberGeneratorClient } from '@/components/tools/invoice-number-generator-client';
import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { AdSlot } from '@/components/ads/ad-slot';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildBreadcrumbSchema, buildFaqSchema, type FaqEntry } from '@/lib/seo/schema';

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/tools/invoice-number-generator',
    title: 'Invoice Number Generator Tool',
    description:
      'Generate sequential invoice number formats with financial-year prefixes, zero padding, and 16-character India GST validation.',
  });
}

const NUMBER_TOOL_FAQS: FaqEntry[] = [
  {
    q: 'Why does the generator check a 16-character limit?',
    a: 'Under Rule 46 of India’s CGST Rules, GST tax invoice numbers may not exceed 16 characters and must be unique within a financial year using alphanumeric characters plus hyphens (`-`) or slashes (`/`).',
  },
  {
    q: 'Should invoice numbers reset to 0001 every April 1?',
    a: 'Including the financial year in the string (e.g., `INV/26-27/0001` rolling cleanly to `INV/27-28/0001` next April) lets you reset serials safely each fiscal year without ever repeating a past invoice ID.',
  },
  {
    q: 'Should Estimates and Credit Notes use the same serial sequence as Invoices?',
    a: 'No. Always separate Estimates (`EST-`), Proforma bills (`PRO-`), and Credit Notes (`CN-`) into independent series so declined quotes do not leave unexplained gaps in your Tax Invoice sequence.',
  },
];

export default function InvoiceNumberGeneratorPage() {
  const siteUrl = resolveRequestSiteUrl();

  return (
    <div className="min-h-screen flex flex-col text-foreground font-sans">
      <JsonLd
        data={[
          buildBreadcrumbSchema(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Invoice Number Generator', path: '/tools/invoice-number-generator' },
          ]),
          buildFaqSchema(NUMBER_TOOL_FAQS),
        ]}
      />
      <PublicHeader />

      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-12 sm:py-16 space-y-14 flex-1">
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Invoice Number Generator &amp; Format Tester
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Design sequential invoice formats with clean prefixes, financial-year markers, zero padding, and instant 16-character Rule 46 verification.
          </p>
        </header>

        <InvoiceNumberGeneratorClient />

        <section aria-labelledby="numbering-guide-heading" className="max-w-3xl mx-auto space-y-8 pt-4">
          <div className="space-y-3">
            <h2 id="numbering-guide-heading" className="text-2xl font-semibold tracking-tight text-foreground">
              Invoice Numbering Best Practices
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              A disciplined numbering structure makes client reconciliation effortless, avoids duplicate bills during peak months, and ensures CSV exports and shared folders sort sequentially from first invoice to last.
            </p>
          </div>

          <ul className="list-disc ps-6 space-y-2.5 text-sm text-muted-foreground leading-relaxed">
            <li>
              <strong className="text-foreground">Keep tax series consecutive:</strong> Avoid deleting a issued Tax Invoice to reuse its serial—use a linked Credit Note when reversing charges.
            </li>
            <li>
              <strong className="text-foreground">Pad digits cleanly:</strong> Four digits (`0001`–`9999`) keep alphabetical filenames aligned chronologically.
            </li>
            <li>
              <strong className="text-foreground">Avoid prohibited symbols:</strong> Skip spaces, `#`, `&amp;`, or `.` inside GST invoice serials; stick strictly to letters, digits, `-`, and `/`.
            </li>
          </ul>

          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Verify branch-specific numbering series rules with your Chartered Accountant (CA) or tax advisor. See our full{' '}
              <Link href="/blog/how-to-number-your-invoices" className="font-semibold underline">
                How to Number Your Invoices guide
              </Link>{' '}
              or test calculations with the{' '}
              <Link href="/tools/gst-calculator" className="font-semibold underline">
                GST Calculator
              </Link>.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>
            <FaqAccordion items={NUMBER_TOOL_FAQS} />
          </div>

          <AdSlot placement="tool-numbering" />
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
