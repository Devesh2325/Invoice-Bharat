import {
  APP_CONFIG,
  PLANS,
  UNLIMITED_DOCUMENTS,
  type PlanId,
} from '@invoice/core';
import { TEMPLATES } from '@invoice/theme';
import { siteConfig } from '@/config/site';

const starterAllowedTemplates = APP_CONFIG.plans.starter.allowedTemplateIds;
export const FREE_TEMPLATE_IDS: string[] = Array.isArray(starterAllowedTemplates)
  ? starterAllowedTemplates
  : Object.keys(TEMPLATES);
export const FREE_TEMPLATE_COUNT = FREE_TEMPLATE_IDS.length;
export const TOTAL_TEMPLATE_COUNT = Object.keys(TEMPLATES).length;

/**
 * Feature flags — strictly OFF by default until explicitly enabled via env vars.
 */
export const PLAN_FEATURE_FLAGS = {
  annualBillingToggle: process.env.NEXT_PUBLIC_FEATURE_ANNUAL_BILLING === 'true',
  lowPricedStarterPlan: process.env.NEXT_PUBLIC_FEATURE_STARTER_PLAN === 'true',
} as const;

export const VIRAL_ATTRIBUTION_CONFIG = {
  enabledOnFreeTier: process.env.NEXT_PUBLIC_VIRAL_ATTRIBUTION !== 'false',
  label: `Made with ${siteConfig.brandName}`,
} as const;

export const FREE_LIMIT_CLARIFICATION = {
  anonymousSummary: `Anonymous visitors (no sign-in): unlimited browser-local drafts and instant A4 PDF, Excel, CSV, or PNG downloads using ${FREE_TEMPLATE_COUNT} free templates (with ${siteConfig.brandName} watermark). Drafts stay locally in your browser unless you create a Share link.`,
  signedInSummary: `Signed-in Free workspaces: up to ${APP_CONFIG.trialInvoiceLimit} saved cloud workspace documents, customer ledger, and ${FREE_TEMPLATE_COUNT} free templates (with ${siteConfig.brandName} watermark).`,
} as const;

export interface PublicPlanCard {
  id: 'free' | 'starter_low' | 'pro' | 'enterprise';
  corePlanId: PlanId;
  name: string;
  badge: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  periodMonthlyLabel: string;
  periodYearlyLabel: string;
  cta: string;
  ctaHref: string;
  featured: boolean;
  highlights: string[];
}

export const BASE_PUBLIC_PLANS: PublicPlanCard[] = [
  {
    id: 'free',
    corePlanId: 'starter',
    name: 'Free',
    badge: '100% Free',
    description: `Create invoices anonymously without sign-in, or save up to ${APP_CONFIG.trialInvoiceLimit} workspace documents with a free account.`,
    priceMonthly: 0,
    priceYearly: 0,
    periodMonthlyLabel: `Free anonymously in browser • up to ${APP_CONFIG.trialInvoiceLimit} saved workspace documents`,
    periodYearlyLabel: `Free anonymously in browser • up to ${APP_CONFIG.trialInvoiceLimit} saved workspace documents`,
    cta: 'Start Free — No Card Needed',
    ctaHref: '/create',
    featured: false,
    highlights: [
      'Unlimited anonymous local PDFs (no sign-in needed)',
      `${APP_CONFIG.trialInvoiceLimit} saved workspace documents on free account`,
      'Automatic CGST/SGST/IGST, VAT & sales tax math',
      'Browser-generated UPI QR & bank details',
      `${FREE_TEMPLATE_COUNT} free A4 templates`,
      `Includes ${siteConfig.brandName} watermark`,
    ],
  },
  {
    id: 'pro',
    corePlanId: 'pro',
    name: 'Professional',
    badge: 'Most Popular',
    description: 'For freelancers, agencies & growing businesses that invoice regularly.',
    priceMonthly: PLANS.pro.priceMonthly,
    priceYearly: PLANS.pro.priceYearly,
    periodMonthlyLabel: 'per month, billed monthly',
    periodYearlyLabel: 'per month, billed annually',
    cta: 'Choose Professional',
    ctaHref: '/signup',
    featured: true,
    highlights: [
      PLANS.pro.maxInvoicesPerMonth >= UNLIMITED_DOCUMENTS
        ? 'Unlimited saved workspace invoices & quotes'
        : `${PLANS.pro.maxInvoicesPerMonth} saved documents`,
      `All ${TOTAL_TEMPLATE_COUNT} invoice & document templates`,
      'No watermark on exported PDFs or share links',
      'Products & barcode inventory tracking',
      'Customer ledger & balance tracking',
      'Invoice editor for your own website or app',
      'Priority support',
    ],
  },
  {
    id: 'enterprise',
    corePlanId: 'enterprise',
    name: 'Enterprise',
    badge: 'Maximum Scale',
    description: 'For businesses that want their own name and logo in place of ours.',
    priceMonthly: PLANS.enterprise.priceMonthly,
    priceYearly: PLANS.enterprise.priceYearly,
    periodMonthlyLabel: 'per month, billed monthly',
    periodYearlyLabel: 'per month, billed annually',
    cta: 'Contact Sales / Enterprise',
    ctaHref: '/contact',
    featured: false,
    highlights: [
      'Everything included in Professional',
      'Your own name, logo and colours in the dashboard and on shared invoices',
      'Your support email, website and footer text on shared invoices',
      'We set up your branding for you',
    ],
  },
];

export const OPTIONAL_STARTER_LOW_PLAN: PublicPlanCard = {
  id: 'starter_low',
  corePlanId: 'starter',
  name: 'Starter Plus',
  badge: 'Optional Tier',
  description: 'Low-priced starter tier for solo consultants needing higher monthly cloud saves.',
  priceMonthly: 199,
  priceYearly: 159,
  periodMonthlyLabel: 'per month, billed monthly',
  periodYearlyLabel: 'per month, billed annually',
  cta: 'Choose Starter Plus',
  ctaHref: '/signup',
  featured: false,
  highlights: [
    'Up to 30 saved workspace documents',
    `All ${TOTAL_TEMPLATE_COUNT} templates`,
    'No watermark on exported PDFs',
  ],
};

export function getVisiblePublicPlans(): PublicPlanCard[] {
  if (!PLAN_FEATURE_FLAGS.lowPricedStarterPlan) {
    return BASE_PUBLIC_PLANS;
  }
  return [BASE_PUBLIC_PLANS[0], OPTIONAL_STARTER_LOW_PLAN, BASE_PUBLIC_PLANS[1], BASE_PUBLIC_PLANS[2]];
}

export interface ComparisonRow {
  feature: string;
  free: string | boolean;
  pro: string | boolean;
  enterprise: string | boolean;
}

export const PLAN_COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Anonymous browser PDFs (no sign-in)',
    free: 'Unlimited (local draft)',
    pro: 'Unlimited',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Saved cloud workspace documents',
    free: `Up to ${APP_CONFIG.trialInvoiceLimit}`,
    pro: 'Unlimited',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Automatic GST, VAT & sales tax math',
    free: true,
    pro: true,
    enterprise: true,
  },
  {
    feature: 'Bank details & browser UPI QR code',
    free: true,
    pro: true,
    enterprise: true,
  },
  {
    feature: 'Invoice templates included',
    free: `${FREE_TEMPLATE_COUNT} free`,
    pro: `All ${TOTAL_TEMPLATE_COUNT}`,
    enterprise: `All ${TOTAL_TEMPLATE_COUNT}`,
  },
  {
    feature: 'Products & inventory catalog',
    free: false,
    pro: true,
    enterprise: true,
  },
  {
    feature: 'Invoice editor for your own website or app',
    free: false,
    pro: true,
    enterprise: true,
  },
  {
    feature: 'Your own name, logo and colours in place of ours',
    free: false,
    pro: false,
    enterprise: true,
  },
  {
    feature: 'Watermark removed on PDFs & shares',
    free: false,
    pro: true,
    enterprise: true,
  },
  {
    feature: 'Priority support',
    free: false,
    pro: true,
    enterprise: true,
  },
];

export function formatPlanInr(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}
