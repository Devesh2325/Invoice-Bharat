import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { resolveRequestSiteUrl } from './request-origin';

export function fitPageTitle(baseTitle: string, maxTotalChars = 60): string {
  const clean = baseTitle.trim();
  const suffixLength = 3 + siteConfig.brandName.length; // " | " + brandName
  const maxBase = Math.max(18, maxTotalChars - suffixLength);
  if (clean.length <= maxBase) return clean;
  const sliced = clean.slice(0, maxBase - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 12 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

export function fitMetaDescription(description: string, maxChars = 160): string {
  const clean = description.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

export interface PublicMetadataOptions {
  path: string;
  title?: string;
  description: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildPublicMetadata({
  path,
  title,
  description,
  type = 'website',
  publishedTime,
  modifiedTime,
}: PublicMetadataOptions): Metadata {
  const siteUrl = resolveRequestSiteUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = normalizedPath === '/' ? siteUrl : `${siteUrl}${normalizedPath}`;
  const fittedDesc = fitMetaDescription(description, 160);
  const fullTitle = title ? `${fitPageTitle(title)} | ${siteConfig.brandName}` : `${siteConfig.brandName} — ${siteConfig.tagline}`;

  return {
    ...(title ? { title: fitPageTitle(title) } : {}),
    description: fittedDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description: fittedDesc,
      url: canonicalUrl,
      siteName: siteConfig.brandName,
      type,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: `${siteUrl}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${siteConfig.brandName} — ${siteConfig.ogImageText}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: fittedDesc,
      images: [`${siteUrl}/opengraph-image`],
    },
  };
}

export function buildNoIndexMetadata(title: string, description: string): Metadata {
  return {
    title: fitPageTitle(title),
    description: fitMetaDescription(description, 160),
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}
