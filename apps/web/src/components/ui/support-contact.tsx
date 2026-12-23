import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

/** The support email, or the contact form until NEXT_PUBLIC_SUPPORT_EMAIL is set. */
export function SupportContact({ className = 'text-primary underline' }: { className?: string }) {
  return siteConfig.supportEmail ? (
    <a href={`mailto:${siteConfig.supportEmail}`} className={className}>
      {siteConfig.supportEmail}
    </a>
  ) : (
    <Link href="/contact" className={className}>
      our contact form
    </Link>
  );
}
