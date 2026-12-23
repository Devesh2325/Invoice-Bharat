'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { APP_CONFIG, SITE_CONFIG, type DocumentModel, type EmbedPrefill } from '@invoice/core';
import { Button } from '@/components/ui/button';
import { PublicHeader } from '@/components/layout/public-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { ArrowRight } from 'lucide-react';

interface Sample {
  id: string;
  label: string;
  appName: string;
  color: string;
  prefill: EmbedPrefill;
}

/** Made-up apps in different countries. Totals are left out because the editor always works them out. */
const SAMPLES: Sample[] = [
  {
    id: 'booking',
    label: 'Booking app, US',
    appName: 'Sample Bookings',
    color: '#0F766E',
    prefill: {
      currency: 'USD',
      accentColor: '#0F766E',
      sender: { name: 'Lakeside Studio', address: { city: 'Austin', state: 'Texas', country: 'United States' } },
      client: { name: 'Globex Events', email: 'accounts@example.com', address: { city: 'Dallas', state: 'Texas', country: 'United States' } },
      items: [
        { description: 'Studio hire, full day', quantity: 2, unitPrice: 450, taxRate: 8.25 },
        { description: 'Lighting kit', quantity: 1, unitPrice: 120, taxRate: 8.25 },
      ],
    },
  },
  {
    id: 'coaching',
    label: 'Coaching app, India',
    appName: 'Sample Coaching',
    color: '#4F46E5',
    prefill: {
      currency: 'INR',
      accentColor: '#4F46E5',
      sender: { name: 'Bright Path Classes', address: { city: 'Pune', state: '27 - Maharashtra', country: 'India' } },
      client: { name: 'Acme Learning', email: 'accounts@example.com', address: { city: 'Bengaluru', state: '29 - Karnataka', country: 'India' } },
      items: [{ description: 'Staff training, monthly batch', hsnCode: '999293', quantity: 1, unitPrice: 25000, taxRate: 18 }],
    },
  },
  {
    id: 'agency',
    label: 'Agency portal, UK',
    appName: 'Sample Agency Portal',
    color: '#BE185D',
    prefill: {
      currency: 'GBP',
      accentColor: '#BE185D',
      sender: { name: 'Northside Design', address: { city: 'Leeds', country: 'United Kingdom' } },
      client: { name: 'Initech Ltd', email: 'accounts@example.com', address: { city: 'London', country: 'United Kingdom' } },
      items: [
        { description: 'Website design', quantity: 1, unitPrice: 2400, taxRate: 20 },
        { description: 'Hosting support, hours', quantity: 6, unitPrice: 65, taxRate: 20 },
      ],
    },
  },
];

/** Fits on the screen, so the editor's Save button is in view on phones too. */
const EDITOR_HEIGHT = 'min(820px, 80vh)';

type EmbedSdk = {
  mount: (target: HTMLElement, options: { height: string; document: EmbedPrefill; onSave: (invoice: DocumentModel) => void }) => { destroy: () => void };
};

/** The parts of the invoice worth showing here. The host really receives the whole document. */
function summarise(invoice: DocumentModel) {
  return JSON.stringify(
    {
      documentNumber: invoice.documentNumber,
      issueDate: invoice.issueDate,
      currency: invoice.currency,
      client: { name: invoice.client?.name, email: invoice.client?.email },
      items: invoice.items.map(({ description, quantity, unitPrice, taxRate }) => ({ description, quantity, unitPrice, taxRate })),
      summary: {
        subtotal: invoice.summary?.subtotal,
        totalTax: invoice.summary?.totalTax,
        grandTotal: invoice.summary?.grandTotal,
      },
    },
    null,
    2
  );
}

export default function EmbedDemoClient() {
  const [sampleId, setSampleId] = useState(SAMPLES[0].id);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [received, setReceived] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const sample = SAMPLES.find((item) => item.id === sampleId) || SAMPLES[0];

  useEffect(() => {
    const sdk = (window as unknown as Record<string, EmbedSdk | undefined>)[SITE_CONFIG.internal.embedGlobalName];
    if (!scriptLoaded || !sdk || !container.current) return;
    setReceived(null);
    const instance = sdk.mount(container.current, {
      height: EDITOR_HEIGHT,
      document: sample.prefill,
      onSave: (invoice) => setReceived(summarise(invoice)),
    });
    return () => instance.destroy();
  }, [scriptLoaded, sample]);

  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <Script src="/embed.js" onReady={() => setScriptLoaded(true)} />
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-14 sm:px-6">
        <header>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            See the invoice editor <span className="brand-text">inside another app</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            The app below is made up, but the editor inside it is the real one. Change anything, then click Save. Nothing you type here is stored.
          </p>
        </header>

        <section aria-label="Live demo">
          <div className="flex flex-wrap gap-2">
            {SAMPLES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === sample.id}
                onClick={() => setSampleId(item.id)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  item.id === sample.id ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background hover:border-primary/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="paper-shadow mt-5 overflow-hidden rounded-2xl border border-border bg-background">
            <div className="flex items-center justify-between gap-4 px-5 py-3 text-white" style={{ backgroundColor: sample.color }}>
              <span translate="no" className="font-semibold">{sample.appName}</span>
              <span className="text-sm">New invoice</span>
            </div>
            <div ref={container} style={{ minHeight: EDITOR_HEIGHT }} />
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-semibold tracking-tight">What the app receives</h2>
          <p role="status" className="mt-2 leading-relaxed text-muted-foreground">
            {received
              ? 'The app received this invoice. It is shortened here to the main fields.'
              : 'Click Save in the editor above and the invoice appears here, ready for the app to store.'}
          </p>
          {received && (
            <pre translate="no" className="mt-4 max-h-96 overflow-auto rounded-2xl bg-slate-950 p-5 text-sm leading-relaxed text-slate-100">
              <code>{received}</code>
            </pre>
          )}
        </section>

        <section className="glass-card rounded-3xl p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold tracking-tight">Want this in your product?</h2>
          <p className="mx-auto mt-2 max-w-xl leading-relaxed text-muted-foreground">
            Tell us what your app does and how you invoice today. The {APP_CONFIG.brandName} editor works in any web page.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contact">
              <Button size="lg" className="brand-gradient h-12 w-full px-6 text-base font-semibold text-white sm:w-auto">
                Talk to us <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/integrations">
              <Button size="lg" variant="outline" className="h-12 w-full px-6 text-base font-medium sm:w-auto">
                How it works
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
