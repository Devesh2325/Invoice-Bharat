import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { BrandWordmark } from '@/components/ui/brand-wordmark';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { siteConfig } from '@/config/site';

/** The centred card used by the password pages. */
export function AuthPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen flex flex-col justify-center items-center p-6 font-sans">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex justify-center">
            <BrandWordmark name={siteConfig.brandName} size="lg" />
          </Link>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{intro}</p>
        </div>
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg">
          <CardContent className="p-6 space-y-4">{children}</CardContent>
        </Card>
        <div className="text-center text-sm">
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}

export function AuthError({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 text-sm"
    >
      {children}
    </p>
  );
}
