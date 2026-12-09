import type { Metadata } from 'next';
import { TenantLayout } from '@/components/layout/tenant-layout';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Workspace Dashboard',
  'Manage your saved invoices, customers, items, and workspace settings.'
);

/** Keeps the sidebar and top bar in place while moving between dashboard pages. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <TenantLayout>{children}</TenantLayout>;
}
