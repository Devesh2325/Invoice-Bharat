'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronDown, Search } from 'lucide-react';
import { PAGE_FAQS } from '@/content/faqs';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { AdSlot } from '@/components/ads/ad-slot';

export default function FaqPageClient() {
  const [search, setSearch] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visibleIndices = useMemo(() => {
    const query = search.trim().toLowerCase();
    return new Set(
      PAGE_FAQS.map((f, i) =>
        !query || f.q.toLowerCase().includes(query) || f.a.toLowerCase().includes(query) ? i : -1
      ).filter((i) => i >= 0)
    );
  }, [search]);

  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <PublicHeader />

      <main className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-4xl font-semibold tracking-tight">Frequently asked questions</h1>

        <div className="relative mt-6">
          <Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label="Search questions"
            placeholder="Search questions"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenIndex(null);
            }}
            className="h-10 ps-9 text-sm"
          />
        </div>

        <div className="mt-6 divide-y divide-border border-y border-border">
          {visibleIndices.size === 0 && (
            <p className="py-8 text-center text-muted-foreground">No questions match “{search}”.</p>
          )}
          {PAGE_FAQS.map((item, index) => {
            const matches = visibleIndices.has(index);
            const open = openIndex === index;
            return (
              <div key={item.q} className={matches ? '' : 'hidden'}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-start font-medium"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <div
                  className={`grid transition-all duration-200 ${
                    open ? 'grid-rows-[1fr] pb-4 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="leading-relaxed text-muted-foreground">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10">
          <h2 className="text-lg font-semibold">Still have a question?</h2>
          <p className="mt-1 text-muted-foreground">Send us a message and we’ll help you out.</p>
          <Link href="/contact" className="mt-4 inline-block">
            <Button variant="outline" className="h-10 font-medium">
              Contact us
            </Button>
          </Link>
        </div>
      </main>

      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pb-8">
        <AdSlot placement="faq" />
      </div>

      <PublicFooter />
    </div>
  );
}
