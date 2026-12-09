import type { MetadataRoute } from 'next';
import { TEMPLATES } from '@invoice/theme';
import { getMarkdownBlogPosts } from '@/lib/content/blog-loader';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = resolveRequestSiteUrl();
  const now = new Date().toISOString();

  const staticRoutes = [
    '',
    '/create',
    '/templates',
    '/tools/gst-calculator',
    '/tools/invoice-number-generator',
    '/features',
    '/pricing',
    '/faq',
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/refund-policy',
    '/acceptable-use',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : route === '/create' ? 0.9 : 0.7,
  }));

  const templateEntries: MetadataRoute.Sitemap = Object.keys(TEMPLATES).map((slug) => ({
    url: `${baseUrl}/templates/${slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = getMarkdownBlogPosts()
    .filter((post) => post.isPublished)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt || post.publishedAt || now,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [...staticEntries, ...templateEntries, ...blogEntries];
}
