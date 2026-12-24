'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, CheckCircle2, Copy, AlertTriangle, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { validateGstInvoiceNumber } from '@invoice/core';
import { generateInvoiceNumberSeries } from '@/lib/tools/calculators';

const PRESETS = [
  { label: 'India GST Financial Year', prefix: 'INV', separator: '/' as const, yearSegment: '26-27', padding: 4 },
  { label: 'Calendar Year Standard', prefix: 'INV', separator: '-' as const, yearSegment: '2026', padding: 4 },
  { label: 'Studio Short FY', prefix: 'SL', separator: '/' as const, yearSegment: '2627', padding: 3 },
  { label: 'Credit Note Series', prefix: 'CN', separator: '/' as const, yearSegment: '26-27', padding: 3 },
  { label: 'Estimate / Quote Series', prefix: 'EST', separator: '-' as const, yearSegment: '2026', padding: 3 },
];

export function InvoiceNumberGeneratorClient() {
  const [prefix, setPrefix] = useState('INV');
  const [separator, setSeparator] = useState<'-' | '/' | ''>('/');
  const [yearSegment, setYearSegment] = useState('26-27');
  const [padding, setPadding] = useState(4);
  const [startSeq, setStartSeq] = useState(1);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const series = useMemo(
    () =>
      generateInvoiceNumberSeries({
        prefix,
        separator,
        yearSegment,
        padding,
        startSeq,
        count: 5,
      }),
    [prefix, separator, yearSegment, padding, startSeq]
  );

  // Numbers get longer as they count up, so every number listed is checked. This shows the first one that breaks the rule.
  const { checkedNumber, validation } = useMemo(() => {
    const checks = series.map((number) => ({ checkedNumber: number, validation: validateGstInvoiceNumber(number) }));
    return checks.find((check) => !check.validation.valid) ?? checks[checks.length - 1];
  }, [series]);

  const handleCopy = (value: string, idx: number) => {
    navigator.clipboard?.writeText(value).catch(() => null);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="rounded-2xl border border-border bg-card shadow-xl p-6 sm:p-8 grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-6 space-y-5">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground block">
            Quick Format Presets
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPrefix(preset.prefix);
                  setSeparator(preset.separator);
                  setYearSegment(preset.yearSegment);
                  setPadding(preset.padding);
                }}
                className="rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Prefix</span>
            <Input
              value={prefix}
              dir="ltr"
              maxLength={8}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="INV"
              className="h-10 font-mono text-sm"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Year Segment</span>
            <Input
              value={yearSegment}
              dir="ltr"
              maxLength={8}
              onChange={(e) => setYearSegment(e.target.value)}
              placeholder="26-27"
              className="h-10 font-mono text-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Separator</span>
            <select
              value={separator}
              onChange={(e) => setSeparator(e.target.value as '-' | '/' | '')}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-mono"
            >
              <option value="/">Slash (/)</option>
              <option value="-">Hyphen (-)</option>
              <option value="">None</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Zero Digits</span>
            <select
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-mono"
            >
              <option value={3}>3 (001)</option>
              <option value={4}>4 (0001)</option>
              <option value={5}>5 (00001)</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Start No.</span>
            <Input
              type="number"
              min={1}
              max={999999}
              value={startSeq}
              onChange={(e) => setStartSeq(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 font-mono text-sm"
            />
          </label>
        </div>

        <div
          className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
            validation.valid
              ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-200'
          }`}
        >
          {validation.valid ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-0.5">
            <div className="font-semibold">
              {validation.valid
                ? `India GST Rule 46 Check Passed (${validation.length}/16 characters)`
                : `Exceeds or breaks Rule 46 constraints (${validation.length}/16 characters)`}
            </div>
            {!validation.valid && <bdi translate="no" className="block font-mono font-semibold">{checkedNumber}</bdi>}
            <p className="opacity-90">
              {validation.within16Chars
                ? 'Length stays within the 16-character ceiling.'
                : 'Shorten your prefix or year segment so total length is 16 characters or fewer.'}{' '}
              {!validation.allowedCharsOnly &&
                'Use only letters, numbers, hyphens (-), and forward slashes (/).'}
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl bg-muted/40 border border-border p-5 sm:p-6 flex flex-col justify-between space-y-5">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Hash className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Preview Next 5 Sequential Numbers</span>
          </div>

          <ul className="space-y-2">
            {series.map((num, idx) => (
              <li
                key={num}
                className="flex items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2.5"
              >
                <bdi translate="no" className="font-mono text-sm font-semibold text-foreground">{num}</bdi>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => handleCopy(num, idx)}
                  className="h-7 px-2 text-xs gap-1"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                    </>
                  )}
                </Button>
              </li>
            ))}
          </ul>
        </div>

        <Link href={`/create?number=${encodeURIComponent(series[0])}`} className="block">
          <Button className="w-full brand-gradient text-white font-bold h-11 rounded-xl">
            Start Creating Invoice <ArrowRight className="ms-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
