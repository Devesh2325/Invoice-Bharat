import type { Metadata } from 'next';
import AdminLayoutShell from '@/components/layout/admin-layout-shell';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildNoIndexMetadata(
  'Platform Admin',
  'Restricted administration console.'
);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
