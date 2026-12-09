'use client';

import Link from 'next/link';
import { siteConfig, isTodoPlaceholder } from '@/config/site';
import { BrandWordmark } from '@/components/ui/brand-wordmark';
import { useTenant } from '@/lib/auth/tenant-context';
import { useHostBrand } from '@/lib/platform/platform-provider';
import { OPEN_COOKIE_PREFERENCES_EVENT } from '@/lib/privacy/consent';

const GROUPS = [
  {
    title: 'Product',
    links: [
      { label: 'Invoice Generator', href: '/create' },
      { label: 'Templates', href: '/templates' },
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
    ],
  },
  {
    title: 'Resources & Tools',
    links: [
      { label: 'GST Calculator', href: '/tools/gst-calculator' },
      { label: 'Invoice Number Generator', href: '/tools/invoice-number-generator' },
      { label: 'Blog', href: '/blog' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Contact Support', href: '/contact' },
    ],
  },
  {
    title: 'Legal & Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Refund Policy', href: '/refund-policy' },
      { label: 'Acceptable Use', href: '/acceptable-use' },
      { label: 'Report Abuse', href: '/acceptable-use#report-abuse' },
    ],
  },
];

export function PublicFooter() {
  const { brandSettings } = useTenant();
  const hostBrand = useHostBrand();
  const isWhiteLabel = Boolean((brandSettings?.whiteLabelEnabled && brandSettings.businessName) || hostBrand?.name);
  const brandName =
    (brandSettings?.whiteLabelEnabled && brandSettings.businessName) || hostBrand?.name || siteConfig.brandName;
  const brandLogo = brandSettings?.whiteLabelEnabled ? brandSettings?.logoUrl : hostBrand?.logoUrl;

  return (
    <footer className="mt-auto border-t border-border py-10 text-sm text-muted-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:px-6 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Link href="/">
            <BrandWordmark name={brandName} logoUrl={isWhiteLabel ? brandLogo : undefined} size="sm" />
          </Link>
          <p className="mt-2">{isWhiteLabel ? 'Invoices for businesses in any country.' : siteConfig.tagline}</p>
        </div>
        {GROUPS.map((group) => (
          <div key={group.title}>
            <div className="font-medium text-foreground">{group.title}</div>
            <ul className="mt-2 space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-8 flex flex-col gap-2 border-t border-border px-4 pt-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 max-w-6xl text-xs">
        <div className="space-y-1">
          <div>
            © {new Date().getFullYear()} {isWhiteLabel ? brandName : siteConfig.legalEntityName}. All rights reserved.
          </div>
          {!isWhiteLabel && (
            <div className="text-[11px] text-muted-foreground/85">
              Invoice formatting &amp; calculation tool only; does not file GST returns or issue IRNs. Verify with your CA / tax advisor.
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {!isWhiteLabel && (
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
                }
              }}
              className="hover:text-foreground underline-offset-2 hover:underline"
            >
              Cookie Settings
            </button>
          )}
          {!isWhiteLabel && !isTodoPlaceholder(siteConfig.supportEmail) && (
            <a href={`mailto:${siteConfig.supportEmail}`} className="hover:text-foreground">
              {siteConfig.supportEmail}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
