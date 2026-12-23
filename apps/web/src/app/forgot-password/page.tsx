import type { Metadata } from 'next';
import { ForgotPasswordClient } from '@/components/auth/forgot-password-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata('Forgot Password', 'Get a link to choose a new password for your workspace.');

export default function ForgotPasswordPage() {
  return <ForgotPasswordClient />;
}
