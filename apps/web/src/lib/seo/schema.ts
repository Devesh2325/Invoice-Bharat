import { BlogPost, isTodoPlaceholder, siteConfig } from '@invoice/core';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqEntry {
  q: string;
  a: string;
}

export function buildWebApplicationSchema(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: siteConfig.brandName,
    url: siteUrl,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    description: siteConfig.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
    },
    featureList: [
      'Automatic CGST, SGST, and IGST split calculation',
      '11 built-in currencies including INR, USD, EUR, GBP, CAD, and AUD',
      'UPI payment QR code generation in browser',
      'PDF, Excel (.xlsx), CSV, and PNG invoice export',
      '18 invoice, estimate, purchase order, credit note, and regional templates',
    ],
  };
}

export function buildFaqSchema(faqs: FaqEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbSchema(siteUrl: string, items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const normalized = item.path.startsWith('/') ? item.path : `/${item.path}`;
      const url = normalized === '/' ? siteUrl : `${siteUrl}${normalized}`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: url,
      };
    }),
  };
}

export function buildArticleSchema(siteUrl: string, post: BlogPost) {
  const url = `${siteUrl}/blog/${post.slug}`;
  const publisherName = isTodoPlaceholder(siteConfig.legalEntityName)
    ? siteConfig.brandName
    : siteConfig.legalEntityName;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      '@type': 'Person',
      name:
        (typeof post.author === 'string' ? post.author : post.author?.name) ||
        `${siteConfig.brandName} Editorial Team`,
    },
    publisher: {
      '@type': 'Organization',
      name: publisherName,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/icon`,
      },
    },
    image: `${siteUrl}/opengraph-image`,
  };
}
