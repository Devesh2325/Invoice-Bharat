import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AdSlot } from '@/components/ads/ad-slot';
import type { TemplateGuide } from '@/content/template-guides';

interface TemplateGuideSectionProps {
  guide: TemplateGuide;
  templateId: string;
}

export function TemplateGuideSection({ guide, templateId }: TemplateGuideSectionProps) {
  return (
    <section
      aria-labelledby="template-guide-heading"
      className="border-t border-slate-200 dark:border-slate-800 pt-14 space-y-12"
    >
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          Template Usage Guide
        </span>
        <h2
          id="template-guide-heading"
          className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight"
        >
          {guide.headline}
        </h2>
        <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {guide.whoItIsFor.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
          Mandatory &amp; Recommended Fields
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.mandatoryFields.map((field) => (
            <div
              key={field.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-1.5"
            >
              <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>{field.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
                {field.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
          Worked Invoice Calculation Example
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {guide.workedExample.summary}
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Item / Service</th>
                <th className="px-4 py-3 font-semibold">Qty</th>
                <th className="px-4 py-3 font-semibold text-right">Rate</th>
                <th className="px-4 py-3 font-semibold text-right">Tax</th>
                <th className="px-4 py-3 font-semibold text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {guide.workedExample.rows.map((row) => (
                <tr key={row.item}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{row.item}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{row.qty}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.rate}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.tax}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {guide.workedExample.conclusion}
        </p>

        {guide.taxNote && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200 max-w-3xl">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>{guide.taxNote}</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>Template Frequently Asked Questions</span>
        </h3>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
          {guide.faqs.map((faq) => (
            <div key={faq.q} className="py-4 space-y-1.5">
              <h4 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                {faq.q}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>

      <AdSlot placement="template-guide" />

      <div className="rounded-2xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">Ready to customize this template?</h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Open it directly in our live invoice builder—calculate taxes, add your logo, and export PDF.
          </p>
        </div>
        <Link href={`/create?template=${templateId}`} className="shrink-0">
          <Button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold">
            Open Template in Studio <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
