'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { loadPublishedBlog } from '@/lib/platform/blog-sync';
import Link from 'next/link';
import { useParams, notFound } from 'next/navigation';
import { BlogApi } from '@invoice/api';
import { APP_CONFIG, BlogPost } from '@invoice/core';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { AdSlot } from '@/components/ads/ad-slot';
import { MarkdownContent } from '@/components/content/markdown-content';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Clock, Share2 } from 'lucide-react';

interface BlogPostClientProps {
  initialPost?: BlogPost;
  initialRelated?: BlogPost[];
}

export default function BlogPostClient({ initialPost, initialRelated = [] }: BlogPostClientProps) {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug as string);

  const [post, setPost] = useState<BlogPost | undefined>(initialPost);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialPost) {
      setPost(initialPost);
      return;
    }
    const refresh = () => {
      try {
        const found = BlogApi.getPostBySlug(slug);
        if (found) setPost(found);
      } catch {}
    };
    refresh();
    void loadPublishedBlog();
    window.addEventListener('invoice-blog-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('invoice-blog-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [slug, initialPost]);

  if (!post) {
    notFound();
  }

  const relatedPosts = useMemo(() => {
    if (initialRelated.length > 0) return initialRelated.filter((p) => p.slug !== post.slug).slice(0, 3);
    try {
      return BlogApi.getPublishedPosts().filter((p) => p.slug !== post.slug).slice(0, 3);
    } catch {
      return [];
    }
  }, [initialRelated, post.slug]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href).catch(() => null);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen text-foreground flex flex-col font-sans">
      <PublicHeader />

      <div className="border-b border-border bg-muted/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between text-sm">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-semibold transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to all articles
          </Link>
          <Button variant="outline" size="sm" onClick={handleShare} className="h-7 text-sm font-semibold gap-1.5">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> {copied ? 'Link Copied' : 'Share Article'}
          </Button>
        </div>
      </div>

      <main className="w-full min-w-0 max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-10">
        <div className="space-y-4 text-center sm:text-start">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <Badge variant="outline" className="text-sm font-semibold text-primary">{post.category}</Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" /> {post.readingTimeMinutes} min read
            </span>
            <span className="text-sm text-muted-foreground">&bull; Published {post.publishedAt}</span>
            {post.updatedAt && post.updatedAt !== post.publishedAt && (
              <span className="text-sm text-muted-foreground">&bull; Updated {post.updatedAt}</span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight leading-tight">
            {post.title}
          </h1>

          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            {post.excerpt}
          </p>

          <div className="flex items-center gap-3 pt-4 border-t border-border">
            {post.author.avatarUrl ? (
              <img
                src={post.author.avatarUrl}
                alt={post.author.name}
                className="h-10 w-10 rounded-full object-cover border border-border"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center">
                {post.author.name[0]}
              </div>
            )}
            <div className="text-start text-sm">
              <div className="font-bold text-foreground">{post.author.name}</div>
              <div className="text-muted-foreground">{post.author.role}</div>
            </div>
          </div>
        </div>

        {post.coverImage && (
          <div className="rounded-xl overflow-hidden border border-border shadow-md max-h-[420px]">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <article className="border-y border-border py-8">
          <MarkdownContent content={post.content} />
        </article>

        <AdSlot placement="blog-post" />

        <div className="p-6 sm:p-8 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-start">
            <h2 className="font-bold text-base text-foreground">
              Put this guide to work with {APP_CONFIG.brandName}
            </h2>
            <p className="text-sm text-muted-foreground">
              Create formatted GST invoices with automatic CGST/SGST or IGST calculation and UPI QR codes—no sign-up needed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link href="/create">
              <Button size="sm" className="font-bold text-sm px-5 shadow-sm">
                Create Invoice Now
              </Button>
            </Link>
            <Link href="/tools/gst-calculator">
              <Button size="sm" variant="outline" className="font-bold text-sm">
                GST Calculator
              </Button>
            </Link>
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <div className="space-y-4 pt-4">
            <h2 className="font-bold text-lg text-foreground">Related Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedPosts.map((rel) => (
                <Card key={rel.id} className="p-4 rounded-xl border-border bg-card space-y-2 hover:border-primary/50 transition-colors">
                  <span className="text-xs font-bold text-primary uppercase">{rel.category}</span>
                  <Link href={`/blog/${rel.slug}`}>
                    <h3 className="font-bold text-sm text-foreground hover:underline line-clamp-2">
                      {rel.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-muted-foreground line-clamp-2">{rel.excerpt}</p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
