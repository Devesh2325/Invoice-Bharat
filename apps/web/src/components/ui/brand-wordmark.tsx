'use client';

import React from 'react';
import { FileText } from 'lucide-react';
import { siteConfig } from '@/config/site';

interface BrandWordmarkProps {
  name?: string;
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showBadge?: boolean;
}

const SIZE_CLASSES = {
  sm: {
    wrap: 'gap-2 text-base',
    badge: 'h-7 w-7 rounded-lg',
    icon: 'h-3.5 w-3.5',
    img: 'h-7 w-7 rounded-lg',
  },
  md: {
    wrap: 'gap-2 text-base',
    badge: 'h-8 w-8 rounded-xl',
    icon: 'h-4 w-4',
    img: 'h-8 w-8 rounded-xl',
  },
  lg: {
    wrap: 'gap-2.5 text-2xl',
    badge: 'h-9 w-9 rounded-xl',
    icon: 'h-5 w-5',
    img: 'h-9 w-9 rounded-xl',
  },
} as const;

/** Config-driven text wordmark so no raster brand logo asset is required. */
export function BrandWordmark({
  name,
  logoUrl,
  size = 'md',
  className = '',
  showBadge = true,
}: BrandWordmarkProps) {
  const displayName = name || siteConfig.brandName;
  const styles = SIZE_CLASSES[size];

  return (
    <span className={`inline-flex items-center font-semibold tracking-tight text-foreground ${styles.wrap} ${className}`}>
      {showBadge &&
        (logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt={`${displayName} logo`}
            className={`${styles.img} object-contain shrink-0`}
          />
        ) : (
          <span className={`brand-gradient flex shrink-0 items-center justify-center text-white ${styles.badge}`} aria-hidden="true">
            <FileText className={styles.icon} />
          </span>
        ))}
      <span>{displayName}</span>
    </span>
  );
}
