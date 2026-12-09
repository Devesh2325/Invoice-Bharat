import { describe, expect, it } from 'vitest';
import { SEEDED_BLOG_POSTS } from '@invoice/api';
import { siteConfig } from '@invoice/core';
import { getCanonicalRedirectUrl } from '@/lib/seo/canonical-redirect';
import { fitMetaDescription, fitPageTitle } from '@/lib/seo/metadata';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from '@/lib/seo/schema';
import { HOME_FAQS, PAGE_FAQS } from '@/content/faqs';

describe('canonical host redirect', () => {
  it('redirects non-canonical host only when CANONICAL_REDIRECT=true in production', () => {
    const target = getCanonicalRedirectUrl({
      method: 'GET',
      pathname: '/templates',
      search: '?category=tax',
      hostHeader: 'demo-app.vercel.app',
      env: {
        CANONICAL_REDIRECT: 'true',
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        NEXT_PUBLIC_SITE_URL: 'https://invoices.example.com',
      },
    });
    expect(target).toBe('https://invoices.example.com/templates?category=tax');
  });

  it('never redirects when CANONICAL_REDIRECT is not true', () => {
    const target = getCanonicalRedirectUrl({
      method: 'GET',
      pathname: '/',
      search: '',
      hostHeader: 'demo-app.vercel.app',
      env: {
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        NEXT_PUBLIC_SITE_URL: 'https://invoices.example.com',
      },
    });
    expect(target).toBeNull();
  });

  it('never redirects on Vercel preview deployments or localhost', () => {
    expect(
      getCanonicalRedirectUrl({
        method: 'GET',
        pathname: '/pricing',
        search: '',
        hostHeader: 'preview-branch.vercel.app',
        env: {
          CANONICAL_REDIRECT: 'true',
          NODE_ENV: 'production',
          VERCEL_ENV: 'preview',
          NEXT_PUBLIC_SITE_URL: 'https://invoices.example.com',
        },
      })
    ).toBeNull();

    expect(
      getCanonicalRedirectUrl({
        method: 'GET',
        pathname: '/pricing',
        search: '',
        hostHeader: 'localhost:3000',
        env: {
          CANONICAL_REDIRECT: 'true',
          NODE_ENV: 'production',
          NEXT_PUBLIC_SITE_URL: 'https://invoices.example.com',
        },
      })
    ).toBeNull();
  });

  it('skips API routes and requests already on the canonical host', () => {
    expect(
      getCanonicalRedirectUrl({
        method: 'GET',
        pathname: '/api/share/guest',
        search: '',
        hostHeader: 'demo-app.vercel.app',
        env: {
          CANONICAL_REDIRECT: 'true',
          NODE_ENV: 'production',
          NEXT_PUBLIC_SITE_URL: 'https://invoices.example.com',
        },
      })
    ).toBeNull();

    expect(
      getCanonicalRedirectUrl({
        method: 'GET',
        pathname: '/',
        search: '',
        hostHeader: 'invoices.example.com',
        env: {
          CANONICAL_REDIRECT: 'true',
          NODE_ENV: 'production',
          NEXT_PUBLIC_SITE_URL: 'https://invoices.example.com',
        },
      })
    ).toBeNull();
  });
});

describe('metadata fitting & JSON-LD schemas', () => {
  it('keeps rendered page titles <= 60 chars and descriptions <= 160 chars', () => {
    const fittedTitle = fitPageTitle('A Very Long Invoice Template Name For Global Multi-Currency Trade');
    expect(`${fittedTitle} | ${siteConfig.brandName}`.length).toBeLessThanOrEqual(60);

    const longDesc = 'x '.repeat(120);
    expect(fitMetaDescription(longDesc).length).toBeLessThanOrEqual(160);
    expect(fitMetaDescription(siteConfig.description).length).toBeLessThanOrEqual(160);
  });

  it('builds valid WebApplication, FAQPage, BreadcrumbList, and Article schemas', () => {
    const siteUrl = 'https://invoices.example.com';
    const webApp = buildWebApplicationSchema(siteUrl);
    expect(webApp['@type']).toBe('WebApplication');
    expect(webApp.url).toBe(siteUrl);

    const faqSchema = buildFaqSchema(HOME_FAQS);
    expect(faqSchema['@type']).toBe('FAQPage');
    expect(faqSchema.mainEntity.length).toBe(HOME_FAQS.length);
    expect(PAGE_FAQS.length).toBeGreaterThanOrEqual(5);

    const breadcrumbs = buildBreadcrumbSchema(siteUrl, [
      { name: 'Home', path: '/' },
      { name: 'Pricing', path: '/pricing' },
    ]);
    expect(breadcrumbs['@type']).toBe('BreadcrumbList');
    expect(breadcrumbs.itemListElement[1].item).toBe('https://invoices.example.com/pricing');

    const post = SEEDED_BLOG_POSTS[0];
    const article = buildArticleSchema(siteUrl, post);
    expect(article['@type']).toBe('Article');
    expect(article.headline).toBe(post.title);
    expect(article.mainEntityOfPage['@id']).toBe(`https://invoices.example.com/blog/${post.slug}`);
  });
});
