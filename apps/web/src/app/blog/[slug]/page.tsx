import type { Metadata } from 'next';
import { SEEDED_BLOG_POSTS } from '@invoice/api';
import BlogPostClient from '@/components/marketing/blog-post-client';
import { JsonLd } from '@/components/seo/json-ld';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';
import { buildArticleSchema, buildBreadcrumbSchema } from '@/lib/seo/schema';

interface BlogPostPageProps {
  params: { slug: string };
}

export function generateMetadata({ params }: BlogPostPageProps): Metadata {
  const slug = params?.slug || '';
  const post = SEEDED_BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return buildPublicMetadata({
      path: `/blog/${slug}`,
      title: 'Invoicing & GST Guide',
      description: 'Read invoicing, tax compliance, and small-business billing guides.',
      type: 'article',
    });
  }

  return buildPublicMetadata({
    path: `/blog/${post.slug}`,
    title: post.title,
    description: post.excerpt,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post.publishedAt,
  });
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const slug = params?.slug || '';
  const post = SEEDED_BLOG_POSTS.find((p) => p.slug === slug);
  const siteUrl = resolveRequestSiteUrl();

  const schemas: Array<Record<string, unknown>> = [
    buildBreadcrumbSchema(siteUrl, [
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      ...(post ? [{ name: post.title, path: `/blog/${post.slug}` }] : []),
    ]),
  ];
  if (post) {
    schemas.push(buildArticleSchema(siteUrl, post));
  }

  return (
    <>
      <JsonLd data={schemas} />
      <BlogPostClient />
    </>
  );
}
