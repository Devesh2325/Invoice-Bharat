'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GST_RATES } from '@invoice/core';
import { computeGstBreakdown, type GstCalcMode, type GstSupplyType } from '@/lib/tools/calculators';


const formatInr = (value: number) =>
  `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function GstCalculatorClient() {
  const [amountInput, setAmountInput] = useState<string>('10000');
  const [rate, setRate] = useState<number>(18);
  const [mode, setMode] = useState<GstCalcMode>('exclusive');
  const [supplyType, setSupplyType] = useState<GstSupplyType>('intra');

  const numericAmount = parseFloat(amountInput) || 0;
  const isNegative = numericAmount < 0;

  const result = useMemo(
    () =>
      computeGstBreakdown({
        amount: numericAmount,
        gstRatePercent: rate,
        mode,
        supplyType,
      }),
    [numericAmount, rate, mode, supplyType]
  );

  return (
    <div className="rounded-2xl border border-border bg-card shadow-xl p-6 sm:p-8 grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            1. Calculation Mode
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-muted">
            <button
              type="button"
              onClick={() => setMode('exclusive')}
              className={`rounded-lg py-2.5 px-3 text-sm font-semibold transition-all ${
                mode === 'exclusive'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Add GST (Exclusive)
            </button>
            <button
              type="button"
              onClick={() => setMode('inclusive')}
              className={`rounded-lg py-2.5 px-3 text-sm font-semibold transition-all ${
                mode === 'inclusive'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Remove GST (Inclusive)
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="gst-amount-input" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground block">
            {mode === 'exclusive' ? '2. Net Price Before GST (INR)' : '2. Total Gross Price Including GST (INR)'}
          </label>
          <div className="relative">
            <span className="absolute start-3.5 top-2.5 text-sm font-semibold text-muted-foreground">₹</span>
            <Input
              id="gst-amount-input"
              type="number"
              min="0"
              step="0.01"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-invalid={isNegative}
              aria-describedby={isNegative ? 'gst-amount-error' : undefined}
              className={`ps-8 h-11 text-base font-semibold tabular-nums ${isNegative ? 'border-destructive' : ''}`}
              placeholder="10000"
            />
          </div>
          {isNegative && (
            <p id="gst-amount-error" role="alert" className="text-sm font-medium text-destructive">
              Price can't be negative. Enter zero or more.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground block">
            3. GST Tax Slab (%)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {GST_RATES.map((slab) => (
              <button
                key={slab}
                type="button"
                onClick={() => setRate(slab)}
                className={`h-10 px-4 rounded-xl border text-sm font-semibold transition-all ${
                  rate === slab
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border bg-background text-foreground hover:border-primary/50'
                }`}
              >
                {slab}%
              </button>
            ))}
            <div className="flex items-center gap-1.5 ms-auto">
              <label htmlFor="custom-gst-rate" className="text-xs text-muted-foreground">
                Custom %:
              </label>
              <Input
                id="custom-gst-rate"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={rate}
                onChange={(e) => setRate(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                className="w-20 h-10 text-sm font-semibold text-center tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground block">
            4. Supply Type
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-muted">
            <button
              type="button"
              onClick={() => setSupplyType('intra')}
              className={`rounded-lg py-2 px-3 text-xs sm:text-sm font-semibold transition-all ${
                supplyType === 'intra'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Same State (CGST + SGST)
            </button>
            <button
              type="button"
              onClick={() => setSupplyType('inter')}
              className={`rounded-lg py-2 px-3 text-xs sm:text-sm font-semibold transition-all ${
                supplyType === 'inter'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Different State (IGST)
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-muted/40 border border-border p-5 sm:p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Calculator className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>GST Breakdown</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAmountInput('10000');
                setRate(18);
                setMode('exclusive');
                setSupplyType('intra');
              }}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" /> Reset
            </button>
          </div>

          <dl className="space-y-3 text-sm pt-2 border-t border-border">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Taxable Base Value</dt>
              <dd className="font-semibold tabular-nums text-foreground">{formatInr(result.taxableValue)}</dd>
            </div>

            {supplyType === 'intra' ? (
              <>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">CGST ({rate / 2}%)</dt>
                  <dd className="font-semibold tabular-nums text-foreground">{formatInr(result.cgstAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">SGST ({rate / 2}%)</dt>
                  <dd className="font-semibold tabular-nums text-foreground">{formatInr(result.sgstAmount)}</dd>
                </div>
              </>
            ) : (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">IGST ({rate}%)</dt>
                <dd className="font-semibold tabular-nums text-foreground">{formatInr(result.igstAmount)}</dd>
              </div>
            )}

            <div className="flex justify-between border-t border-border pt-3">
              <dt className="text-muted-foreground font-medium">Total GST Amount</dt>
              <dd className="font-bold tabular-nums text-primary">{formatInr(result.totalTax)}</dd>
            </div>

            <div className="flex justify-between border-t border-border pt-3 text-base">
              <dt className="font-bold text-foreground">Final Invoice Total</dt>
              <dd className="font-extrabold tabular-nums text-foreground">{formatInr(result.totalAmount)}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-2.5 pt-2">
          <Link href="/create?template=in-gst" className="block">
            <Button className="w-full brand-gradient text-white font-bold h-11 rounded-xl">
              Create GST Invoice Now <ArrowRight className="ms-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <p className="text-[11px] text-center text-muted-foreground">
            Uses paise-accurate two-decimal rounding. Free with no sign-up required.
          </p>
        </div>
      </div>
    </div>
  );
}
