import fs from 'node:fs';
import path from 'node:path';
import type { BlogPost } from '@invoice/core';
import { siteConfig } from '@/config/site';
import { estimateReadingTimeMinutes, parseFrontmatter } from './markdown';

export const LEGACY_BLOG_SLUG_REDIRECTS: Record<string, string> = {
  'gst-invoicing-rules-india-guide': 'gst-invoice-format-india-mandatory-fields',
  'setup-verified-upi-qr-instant-payments': 'how-to-add-upi-qr-code-to-invoice',
  'invoices-vs-estimates-vs-purchase-orders-guide': 'tax-invoice-vs-proforma-invoice-vs-estimate',
};

function resolveBlogDir(): string | null {
  const candidates = [
    path.join(process.cwd(), 'content', 'blog'),
    path.join(process.cwd(), 'apps', 'web', 'content', 'blog'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return null;
}

export function getMarkdownBlogPosts(): BlogPost[] {
  const blogDir = resolveBlogDir();
  if (!blogDir) return [];

  const files = fs
    .readdirSync(blogDir)
    .filter((f) => f.endsWith('.md') || f.endsWith('.mdx'))
    .sort();

  const posts: BlogPost[] = files.map((fileName) => {
    const raw = fs.readFileSync(path.join(blogDir, fileName), 'utf8');
    const replaced = raw.replace(/\{\{BRAND_NAME\}\}/g, siteConfig.brandName);
    const { data, body } = parseFrontmatter(replaced);
    const slug = String(data.slug || fileName.replace(/\.(md|mdx)$/i, ''));
    const tags = Array.isArray(data.tags) ? data.tags : [];
    const keywords = Array.isArray(data.keywords) ? data.keywords : tags;

    return {
      id: String(data.id || `md_${slug}`),
      slug,
      title: String(data.title || slug),
      excerpt: String(data.excerpt || ''),
      category: String(data.category || 'GST & Taxes'),
      tags,
      author: {
        name: String(data.authorName || `${siteConfig.brandName} Editorial Team`),
        role: String(data.authorRole || 'Tax & Billing Guides'),
      },
      publishedAt: String(data.publishedAt || '2026-04-01'),
      updatedAt: String(data.updatedAt || data.publishedAt || '2026-04-01'),
      readingTimeMinutes:
        typeof data.readingTimeMinutes === 'string' && !Number.isNaN(Number(data.readingTimeMinutes))
          ? Number(data.readingTimeMinutes)
          : estimateReadingTimeMinutes(body),
      isPublished: data.isPublished !== false,
      featured: data.featured === true,
      seo: {
        metaTitle: String(data.metaTitle || data.title || slug),
        metaDescription: String(data.metaDescription || data.excerpt || ''),
        keywords,
      },
      content: body,
    };
  });

  return posts.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
}

export function getMarkdownBlogPostBySlug(slug: string): BlogPost | undefined {
  const canonicalSlug = LEGACY_BLOG_SLUG_REDIRECTS[slug] || slug;
  return getMarkdownBlogPosts().find((p) => p.slug === canonicalSlug);
}
