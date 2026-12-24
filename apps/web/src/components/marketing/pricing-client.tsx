'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Check, X, FilePlus, Info } from 'lucide-react';
import {
  FREE_LIMIT_CLARIFICATION,
  PLAN_COMPARISON_ROWS,
  PLAN_FEATURE_FLAGS,
  formatPlanInr,
  getVisiblePublicPlans,
} from '@/config/plans';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { usePlatformPlans } from '@/lib/platform/platform-provider';
import { trackAnalyticsEvent } from '@/lib/analytics/tracker';

export default function PricingClient() {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
  usePlatformPlans();

  const plans = getVisiblePublicPlans();
  const showAnnualToggle = PLAN_FEATURE_FLAGS.annualBillingToggle;

  return (
    <div className="min-h-screen text-foreground flex flex-col font-sans">
      <PublicHeader />

      <main className="w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-8 py-16 space-y-16 flex-1">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <Badge variant="outline" className="text-sm">Pricing</Badge>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Simple, transparent pricing
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Create invoices free right in your browser with no sign-up required, or upgrade when your business grows.
          </p>

          {showAnnualToggle && (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 p-1 rounded-xl bg-muted/50 border border-border text-sm font-semibold mt-4">
              <button
                type="button"
                onClick={() => setPeriod('monthly')}
                className={`px-3.5 py-1.5 rounded-lg transition-all ${
                  period === 'monthly' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setPeriod('yearly')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  period === 'yearly' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                <span>Yearly</span>
                <span className="rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.2 text-xs font-bold">
                  Save 20%
                </span>
              </button>
            </div>
          )}
        </div>

        <div className={`grid grid-cols-1 gap-6 ${plans.length > 3 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
          {plans.map((p) => {
            const displayPrice = formatPlanInr(
              showAnnualToggle && period === 'yearly' ? p.priceYearly : p.priceMonthly
            );
            const periodLabel =
              showAnnualToggle && period === 'yearly' ? p.periodYearlyLabel : p.periodMonthlyLabel;

            return (
              <Card
                key={p.id}
                className={`border p-6 rounded-xl flex flex-col justify-between space-y-6 bg-card relative ${
                  p.featured ? 'border-primary ring-2 ring-primary shadow-xl' : 'border-border'
                }`}
              >
                {p.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      {p.badge}
                    </span>
                  </div>
                )}
                <div className="space-y-4 !mt-0">
                  <div>
                    <h2 className="font-bold text-lg text-foreground">{p.name}</h2>
                    <p className="text-sm text-muted-foreground mt-1 leading-normal">{p.description}</p>
                  </div>

                  <div>
                    <div className="text-3xl font-semibold text-foreground tabular-nums">{displayPrice}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{periodLabel}</div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border text-sm">
                    {p.highlights.map((h) => (
                      <div key={h} className="flex items-start gap-2 text-muted-foreground">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href={p.ctaHref}
                  onClick={() => {
                    if (p.id !== 'free') {
                      trackAnalyticsEvent('upgrade_click', { plan: p.id, location: 'pricing_page' });
                    } else {
                      trackAnalyticsEvent('create_start', { location: 'pricing_page' });
                    }
                  }}
                >
                  <Button
                    variant={p.featured ? 'default' : 'outline'}
                    className={`w-full text-sm font-bold ${
                      p.featured ? 'bg-primary text-primary-foreground shadow-sm' : ''
                    }`}
                  >
                    {p.cta}
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>

        {/* Anonymous vs Signed-In Free Limit Clarification */}
        <section
          aria-labelledby="free-tier-clarification"
          className="rounded-xl border border-border bg-muted/30 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Info className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <h2 id="free-tier-clarification">How the Free Plan Works: Anonymous vs. Signed-In Workspaces</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <div className="rounded-lg border border-border bg-card p-4 space-y-1">
              <div className="font-semibold text-foreground">No Account (Anonymous Browser Mode)</div>
              <p>{FREE_LIMIT_CLARIFICATION.anonymousSummary}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 space-y-1">
              <div className="font-semibold text-foreground">Free Signed-In Workspace</div>
              <p>{FREE_LIMIT_CLARIFICATION.signedInSummary}</p>
            </div>
          </div>
        </section>

        {/* Feature Comparison Matrix */}
        <div className="space-y-6 pt-4">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold text-foreground">Compare plans</h2>
            <p className="text-sm text-muted-foreground">See what each plan includes.</p>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-x-auto shadow-xs">
            <table className="w-full min-w-[560px] text-start text-sm border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 font-bold text-foreground">
                  <th className="py-3 px-4">Feature</th>
                  <th className="py-3 px-4 text-center w-36">Free</th>
                  <th className="py-3 px-4 text-center w-36 text-primary">Professional</th>
                  <th className="py-3 px-4 text-center w-36">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-muted/20">
                    <td className="py-3 px-4 font-medium text-foreground">{row.feature}</td>
                    <td className="py-3 px-4 text-center font-mono text-xs sm:text-sm">
                      {typeof row.free === 'boolean' ? (
                        row.free ? (
                          <Check className="h-4 w-4 text-emerald-600 mx-auto" aria-label="Included" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" aria-label="Not included" />
                        )
                      ) : (
                        row.free
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs sm:text-sm font-semibold text-primary">
                      {typeof row.pro === 'boolean' ? (
                        row.pro ? (
                          <Check className="h-4 w-4 text-emerald-600 mx-auto" aria-label="Included" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" aria-label="Not included" />
                        )
                      ) : (
                        row.pro
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs sm:text-sm font-semibold text-foreground">
                      {typeof row.enterprise === 'boolean' ? (
                        row.enterprise ? (
                          <Check className="h-4 w-4 text-emerald-600 mx-auto" aria-label="Included" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" aria-label="Not included" />
                        )
                      ) : (
                        row.enterprise
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-8 sm:p-10 rounded-xl bg-muted/30 border border-border text-center space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Start with the free plan</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Create your first invoice right now with no account, or sign up in seconds for cloud customer ledgers.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/create">
              <Button size="sm" className="font-bold text-sm bg-primary text-primary-foreground">
                <FilePlus className="w-3.5 h-3.5 me-1.5" aria-hidden="true" /> Start Free Invoicing
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="outline" size="sm" className="font-bold text-sm">
                Browse Templates
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
