import type { Metadata } from 'next';
import LoginClient from '@/components/auth/login-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Sign In',
  'Sign in to your workspace to manage saved invoices, customers, and catalog items.'
);

export default function LoginPage() {
  return (
    <>
      <h1 className="sr-only">Sign In</h1>
      <LoginClient />
    </>
  );
}
