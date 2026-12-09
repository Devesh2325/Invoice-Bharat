import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  APP_CONFIG,
  CURRENCIES,
  PLANS,
  isTemplateAllowedForPlan,
} from '@invoice/core';
import { TEMPLATES } from '@invoice/theme';
import { siteConfig } from '@/config/site';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { buildFaqSchema, buildWebApplicationSchema } from '@/lib/seo/schema';
import { JsonLd } from '@/components/seo/json-ld';
import { HOME_FAQS } from '@/content/faqs';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  Download,
  Globe,
  QrCode,
  Sparkles,
  Zap,
} from 'lucide-react';

import { HomeHeroPreview } from '@/components/marketing/home-hero-preview';
import { AccountCtaButton } from '@/components/marketing/account-cta-button';

const FaqAccordion = dynamic(
  () => import('@/components/marketing/faq-accordion').then((m) => m.FaqAccordion),
  { ssr: true }
);

export function generateMetadata(): Metadata {
  return buildPublicMetadata({
    path: '/',
    description: siteConfig.description,
  });
}

const CURRENCY_COUNT = Object.keys(CURRENCIES).length;

const HIGHLIGHTED_FEATURES = [
  {
    icon: Zap,
    badge: 'Zero Sign-Up Required',
    badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    title: 'Instant Generator — Use Without Account',
    body: 'Create and download print-ready tax invoices in 30 seconds. No credit card, no password, no email verification needed to get started.',
    cta: 'Create invoice now',
    href: '/create',
  },
  {
    icon: Calculator,
    badge: 'Indian GST & Global Tax',
    badgeColor: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
    title: 'Automatic Dual-State Tax Intelligence',
    body: 'Automatically calculates CGST + SGST (intra-state) or IGST (inter-state) based on client states, with HSN/SAC codes and reverse charge rules.',
    cta: 'Test GST calculation',
    href: '/create',
  },
  {
    icon: QrCode,
    badge: 'UPI & Instant Pay',
    badgeColor: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20',
    title: 'Scan-To-Pay UPI QR Codes',
    body: 'Adds dynamic UPI QR codes directly onto your invoice. Customers scan using Google Pay, PhonePe, Paytm, or BHIM to pay instantly.',
    cta: 'Add UPI details',
    href: '/create',
  },
  {
    icon: Download,
    badge: 'Mobile & Print Perfect',
    badgeColor: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
    title: 'Crisp Vector PDFs & Mobile Share Links',
    body: 'Download print-ready A4 PDFs, share via WhatsApp with native Web Share on mobile, or export to Excel and CSV.',
    cta: 'Preview invoice',
    href: '/create',
  },
  {
    icon: Globe,
    badge: `${CURRENCY_COUNT} Currencies`,
    badgeColor: 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20',
    title: 'Multi-Currency & Exact Decimals',
    body: 'Supports INR, USD, EUR, GBP, AED, SGD, JPY, CAD, AUD, CHF, and KWD with currency-specific decimal precision and deterministic arithmetic.',
    cta: 'Select currency',
    href: '/create',
  },
  {
    icon: Building2,
    badge: 'Company Growth',
    badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    title: 'Customer Ledger & Company Onboarding',
    body: 'Sign up to unlock your business profile, customer address book, product catalog, payment tracking, and automated sequential numbering.',
    cta: 'Set up company profile',
    href: '/signup',
  },
];

function formatPrice(price: number) {
  return `₹${price.toLocaleString('en-IN')}`;
}

export default function LandingPage() {
  const siteUrl = resolveRequestSiteUrl();

  const featuredTemplates = Object.values(TEMPLATES)
    .sort(
      (a, b) =>
        Number(isTemplateAllowedForPlan('starter', b.id)) -
        Number(isTemplateAllowedForPlan('starter', a.id))
    )
    .slice(0, 8);

  const plans = [
    {
      name: 'Free Starter',
      price: formatPrice(0),
      note: 'Ideal for instant invoicing without signing in',
      badge: '100% Free',
      features: [
        `${APP_CONFIG.trialInvoiceLimit} saved documents per signed-in workspace`,
        'Instant PDF generation & browser printing',
        'Automatic GST (CGST/SGST/IGST) math',
        'UPI QR code scan-and-pay support',
        `Standard ${siteConfig.brandName} watermark`,
        '1 Workspace user',
      ],
      cta: 'Start Free — No Card Needed',
      href: '/create',
      featured: false,
    },
    {
      name: 'Professional',
      price: formatPrice(APP_CONFIG.plans.pro.price),
      note: 'For freelancers, agencies & growing businesses',
      badge: 'Most Popular',
      features: [
        'Unlimited invoices, estimates & credit notes',
        'All template layouts unlocked',
        'No watermark on exported PDFs',
        'Product & inventory barcode tracking',
        'Customer address book & balance tracking',
        'Priority email & WhatsApp support',
        `Up to ${PLANS.pro.maxMembers} team members`,
      ],
      cta: 'Choose Professional',
      href: '/signup',
      featured: true,
    },
    {
      name: 'Enterprise',
      price: formatPrice(APP_CONFIG.plans.enterprise.price),
      note: 'For high-volume companies & established businesses',
      badge: 'Maximum Scale',
      features: [
        'Everything included in Professional',
        'Custom brand styling & accent themes',
        'High-volume bulk invoice processing',
        'Full financial audit trails & reporting',
        'Dedicated account manager',
        'Unlimited workspace members',
      ],
      cta: 'Choose Enterprise',
      href: '/signup',
      featured: false,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col text-foreground overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      <JsonLd data={[buildWebApplicationSchema(siteUrl), buildFaqSchema(HOME_FAQS)]} />
      <PublicHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32">
          <div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none rounded-full opacity-70"
            style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, rgba(168,85,247,0.12) 45%, transparent 72%)' }}
          />
          <div
            className="absolute top-1/2 -right-40 w-[450px] h-[450px] pointer-events-none rounded-full opacity-65"
            style={{ background: 'radial-gradient(circle, rgba(91,75,255,0.14) 0%, transparent 70%)' }}
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-xs backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Start Free Without Signing In &bull; Instant PDF &amp; UPI QR</span>
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
                  Professional Invoices in Seconds,{' '}
                  <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Without Any Hassle
                  </span>
                </h1>

                <p className="text-base sm:text-lg leading-relaxed text-muted-foreground max-w-xl mx-auto lg:mx-0">
                  Generate GST and international tax invoices on the fly. Download print-ready PDFs, accept UPI payments directly, and calculate exact tax splits — completely free to start.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <Link href="/create" className="w-full sm:w-auto">
                    <Button size="lg" className="h-13 w-full sm:w-auto px-7 text-base font-bold text-white brand-gradient shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all rounded-xl gap-2">
                      <Zap className="h-5 w-5 fill-current" aria-hidden="true" />
                      <span>Create Free Invoice</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>

                  <AccountCtaButton className="h-13 w-full sm:w-auto px-6 text-base font-semibold border-slate-300 dark:border-slate-700 hover:bg-accent rounded-xl gap-2" />
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-medium text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                    <span>No sign-in required to start</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                    <span>Auto CGST / SGST / IGST</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                    <span>Instant UPI QR</span>
                  </div>
                </div>
              </div>

              <HomeHeroPreview />
            </div>
          </div>
        </section>

        <section id="features" className="py-20 border-y border-border/80 bg-muted/20 relative">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <Badge variant="outline" className="text-xs uppercase font-bold tracking-wider px-3 py-1 text-primary border-primary/30">
                Core Capabilities
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Engineered for Modern Businesses
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Everything you need to create, customize, bill, and get paid with zero frictional setup.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {HIGHLIGHTED_FEATURES.map(({ icon: Icon, badge, badgeColor, title, body, cta, href }) => (
                <div
                  key={title}
                  className="group relative flex flex-col justify-between p-6 rounded-2xl border border-border/80 bg-card hover:border-primary/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                        {badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {body}
                    </p>
                  </div>

                  <div className="pt-6 mt-4 border-t border-border/50">
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:gap-2 transition-all"
                    >
                      <span>{cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl brand-gradient p-8 sm:p-12 text-white shadow-2xl">
            <div className="relative z-10 max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold tracking-wide">
                <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Zero Friction
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Need an invoice right this second? No account needed.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-white/90">
                Jump straight into our interactive invoice studio. Select your tax rules, add items, preview your A4 sheet, and download your print-ready A4 PDF immediately.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link href="/create">
                  <Button size="lg" className="h-12 bg-white text-slate-900 hover:bg-slate-100 font-bold px-6 shadow-md rounded-xl">
                    Launch Invoice Studio Free <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="lg" className="h-12 border-2 border-white/70 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 rounded-xl backdrop-blur-xs shadow-xs">
                    Create Company Account
                  </Button>
                </Link>
              </div>
            </div>

            <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          </div>
        </section>

        <section id="templates" className="py-16 border-t border-border/80 bg-muted/10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <Badge variant="outline" className="text-xs font-semibold mb-2">Print Ready A4</Badge>
                <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                  Templates Designed to Get Paid Faster
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Click any template to start generating with that design immediately.
                </p>
              </div>
              <Link href="/templates" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                View all templates <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {featuredTemplates.map((template) => {
                const accent = template.defaultTokens.primaryColor;
                const free = isTemplateAllowedForPlan('starter', template.id);
                return (
                  <Link
                    key={template.id}
                    href={`/create?template=${template.id}`}
                    className="group rounded-xl border border-border/80 bg-card overflow-hidden hover:border-primary hover:shadow-lg transition-all"
                  >
                    <div className="space-y-2 bg-slate-50 dark:bg-slate-900/60 p-4 border-b border-border/50">
                      <div className="h-2 w-1/2 rounded-full" style={{ backgroundColor: accent }} />
                      <div className="h-1.5 w-3/4 rounded-full bg-slate-200 dark:bg-slate-700" />
                      <div className="h-4 rounded-md opacity-85" style={{ backgroundColor: accent }} />
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
                      <div className="ml-auto h-2 w-1/3 rounded-full" style={{ backgroundColor: accent }} />
                    </div>
                    <div className="p-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                        {template.name}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${free ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-primary/10 text-primary'}`}>
                        {free ? 'Free' : 'Pro'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section id="pricing" className="py-20 border-t border-border/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <Badge variant="outline" className="text-xs uppercase font-bold tracking-wider px-3 py-1 text-primary">
                Transparent Plans
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Simple Pricing for Every Stage
              </h2>
              <p className="text-sm text-muted-foreground">
                Start 100% free with no credit card, upgrade as your business scales.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.name}
                  className={`flex flex-col justify-between rounded-2xl border p-6 bg-card transition-all ${
                    plan.featured
                      ? 'border-2 border-primary shadow-xl ring-2 ring-primary/20 relative'
                      : 'border-border/80 hover:shadow-md'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{plan.note}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        plan.featured ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                      }`}>
                        {plan.badge}
                      </span>
                    </div>

                    <div className="text-3xl font-extrabold text-foreground tabular-nums pt-2">
                      {plan.price}
                      <span className="text-xs font-normal text-muted-foreground"> / month</span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border/60">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="text-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 mt-6">
                    <Link href={plan.href}>
                      <Button
                        className={`w-full font-bold text-xs h-10 rounded-xl ${
                          plan.featured
                            ? 'bg-primary hover:bg-primary-hover text-white shadow-md'
                            : 'border-border'
                        }`}
                        variant={plan.featured ? 'default' : 'outline'}
                      >
                        {plan.cta}
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="py-20 border-t border-border/80 bg-muted/20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-muted-foreground">
                Common questions regarding free usage, GST math, and account capabilities.
              </p>
            </div>

            <FaqAccordion items={HOME_FAQS} />
          </div>
        </section>

        <section className="py-20 text-center mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Ready to generate your first invoice?
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto">
            Zero sign-up required. Choose your template, add your items, and download a formatted A4 PDF in seconds.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/create">
              <Button size="lg" className="h-12 brand-gradient text-white font-bold px-8 rounded-xl shadow-lg shadow-indigo-500/20">
                Create Free Invoice Now <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="h-12 border-border font-semibold px-6 rounded-xl">
                Create Company Workspace
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
