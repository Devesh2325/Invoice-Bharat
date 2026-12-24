'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  calculateDocument,
  detectCurrency,
  getCurrencyTaxProfile,
  formatCurrency,
} from '@invoice/core';
import { Button } from '@/components/ui/button';
import { QrCode, ShieldCheck } from 'lucide-react';

const SAMPLE_COUNTRIES = [
  {
    currency: 'INR',
    label: 'India (GST)',
    taxRate: 18,
    unit: 50,
    seller: {
      name: 'Acme Solutions Pvt. Ltd.',
      taxId: 'GSTIN: 29AAAAA0000A1Z5',
    },
    client: {
      name: 'Nova Retail Enterprises',
      location: 'State: 29 - Karnataka',
    },
    item1: 'Enterprise Software Consulting',
    item2: 'Cloud Infrastructure & Setup',
  },
  {
    currency: 'USD',
    label: 'USA (Sales Tax)',
    taxRate: 8,
    unit: 1,
    seller: {
      name: 'Acme Global Cloud Inc.',
      taxId: 'EIN: 12-3456789',
    },
    client: {
      name: 'Nova Dynamic Systems LLC',
      location: 'State: California, USA',
    },
    item1: 'Enterprise Software Consulting',
    item2: 'Cloud Infrastructure & Setup',
  },
  {
    currency: 'GBP',
    label: 'UK (VAT)',
    taxRate: 20,
    unit: 1,
    seller: {
      name: 'Apex Digital Solutions UK Ltd',
      taxId: 'VAT: GB 123 4567 89',
    },
    client: {
      name: 'Sterling Retail Partners Ltd',
      location: 'London, United Kingdom',
    },
    item1: 'Enterprise Software Consulting',
    item2: 'Cloud Infrastructure & Setup',
  },
  {
    currency: 'SGD',
    label: 'Singapore (GST)',
    taxRate: 9,
    unit: 1,
    seller: {
      name: 'Pacific Core Digital Pte. Ltd.',
      taxId: 'UEN: 202412345M',
    },
    client: {
      name: 'Marina Bay Innovations Pte Ltd',
      location: 'Singapore 048624',
    },
    item1: 'Enterprise Software Consulting',
    item2: 'Cloud Infrastructure & Setup',
  },
];

export function HomeHeroPreview() {
  const [sample, setSample] = useState(SAMPLE_COUNTRIES[0]);

  useEffect(() => {
    const local = detectCurrency(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language);
    const match = SAMPLE_COUNTRIES.find((country) => country.currency === local);
    if (match) setSample(match);
  }, []);

  const sampleItems = useMemo(
    () => [
      { id: 'a', description: sample.item1, quantity: 1, unitPrice: 1500 * sample.unit, taxRate: sample.taxRate },
      { id: 'b', description: sample.item2, quantity: 2, unitPrice: 500 * sample.unit, taxRate: sample.taxRate },
    ],
    [sample]
  );

  const { summary } = useMemo(
    () => calculateDocument({ currency: sample.currency, items: sampleItems }),
    [sample, sampleItems]
  );
  const sampleProfile = getCurrencyTaxProfile(sample.currency);

  return (
    <div className="lg:col-span-6 relative flex justify-center">
      <div className="absolute -top-5 end-2 z-20 hidden sm:flex items-center gap-2 rounded-xl border border-border/80 bg-background/90 px-3.5 py-2 text-xs font-semibold shadow-xl backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
        <span className="text-foreground">⚡ Instant PDF Ready</span>
      </div>

      <div className="absolute -bottom-4 start-0 z-20 hidden sm:flex items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/95 dark:bg-slate-900/95 px-3.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 shadow-xl backdrop-blur-md">
        <QrCode className="h-4 w-4 text-indigo-600" aria-hidden="true" />
        <span>UPI Scan-To-Pay Active</span>
      </div>

      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 sm:p-7 shadow-2xl transition-all duration-300 hover:shadow-indigo-500/10"
        style={{
          transform: 'perspective(1000px) rotateY(-2.5deg) rotateX(1.5deg)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <div className="text-xs font-bold text-primary uppercase tracking-wider">Live Preview</div>
            <div className="text-base font-bold text-foreground">Tax Invoice #INV-2026-00042</div>
          </div>

          <div className="inline-flex max-w-full flex-wrap rounded-lg bg-muted p-1 text-xs" role="group" aria-label="Sample country">
            {SAMPLE_COUNTRIES.map((option) => (
              <button
                key={option.currency}
                type="button"
                aria-pressed={sample.currency === option.currency}
                onClick={() => setSample(option)}
                className={`rounded-md px-2 py-1 font-semibold transition-all ${
                  sample.currency === option.currency
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-slate-500 dark:text-slate-400 block uppercase text-[10px]">Billed By (Seller)</span>
            <span className="font-bold text-foreground block text-sm">{sample.seller.name}</span>
            <span className="text-muted-foreground">{sample.seller.taxId}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-slate-500 dark:text-slate-400 block uppercase text-[10px]">Billed To (Client)</span>
            <span className="font-bold text-foreground block text-sm">{sample.client.name}</span>
            <span className="text-muted-foreground">{sample.client.location}</span>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-border/60">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-start text-muted-foreground">
              <tr>
                <th className="py-2 px-3 font-semibold">Description</th>
                <th className="py-2 px-2 text-end font-semibold">Qty</th>
                <th className="py-2 px-3 text-end font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {sampleItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 px-3 font-medium text-foreground hyphens-auto [overflow-wrap:anywhere]">{item.description}</td>
                  <td className="py-2 px-2 text-end tabular-nums text-muted-foreground">{item.quantity}</td>
                  <td className="py-2 px-3 text-end tabular-nums font-semibold text-foreground">
                    {formatCurrency(item.quantity * item.unitPrice, sample.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-4 ms-auto space-y-1.5 text-xs max-w-xs">
          <div className="flex justify-between text-muted-foreground">
            <dt>Taxable Amount</dt>
            <dd className="tabular-nums font-medium">{formatCurrency(summary.taxableSubtotal, sample.currency)}</dd>
          </div>
          {sample.currency === 'INR' ? (
            <>
              <div className="flex justify-between text-muted-foreground">
                <dt>CGST (9%)</dt>
                <dd className="tabular-nums font-medium">{formatCurrency(summary.totalTax / 2, sample.currency)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>SGST (9%)</dt>
                <dd className="tabular-nums font-medium">{formatCurrency(summary.totalTax / 2, sample.currency)}</dd>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-muted-foreground">
              <dt>{sampleProfile.taxLabel} ({sample.taxRate}%)</dt>
              <dd className="tabular-nums font-medium">{formatCurrency(summary.totalTax, sample.currency)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-border/80 pt-2 text-sm font-bold text-foreground">
            <dt>Final Payable</dt>
            <dd className="tabular-nums text-primary">{formatCurrency(summary.grandTotal, sample.currency)}</dd>
          </div>
        </dl>

        <div className="mt-5 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Auto Tax Breakdown
          </span>
          <Link href="/create">
            <Button size="sm" className="h-8 text-xs font-semibold brand-gradient text-white">
              Generate This Invoice →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
