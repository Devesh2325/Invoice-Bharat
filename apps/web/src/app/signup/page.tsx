import type { Metadata } from 'next';
import SignUpClient from '@/components/auth/signup-client';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Create Account',
  'Create a workspace account to save invoices, customers, items, and templates.'
);

export default function SignUpPage() {
  return (
    <>
      <h1 className="sr-only">Create Workspace Account</h1>
      <SignUpClient />
    </>
  );
}
