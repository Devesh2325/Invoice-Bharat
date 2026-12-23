import type { Metadata } from 'next';
import { ResetPasswordClient } from '@/components/auth/reset-password-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata('Reset Password', 'Choose a new password for your workspace.');

export default function ResetPasswordPage() {
  return <ResetPasswordClient />;
}
