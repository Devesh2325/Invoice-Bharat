import type { Metadata } from 'next';
import OnboardingClient from '@/components/auth/onboarding-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Workspace Onboarding',
  'Configure your business profile, default currency, tax state, and invoice numbering.'
);

export default function OnboardingPage() {
  return <OnboardingClient />;
}
