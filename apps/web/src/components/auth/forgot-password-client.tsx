'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthError, AuthPage } from './auth-page';

export function ForgotPasswordClient() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch('/api/workspaces/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) setSent(true);
      else setError((await res.json().catch(() => ({}))).error || 'Something went wrong. Please try again.');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthPage title="Forgot your password?" intro="Enter your email and we'll send you a link to choose a new one.">
      {error && <AuthError>{error}</AuthError>}
      {sent ? (
        <p role="status" className="text-sm text-slate-700 dark:text-slate-300">
          If this email has an account, we have sent a reset link. Please check your inbox and spam folder. The link works for 1 hour.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Email Address
            </label>
            <Input
              id="reset-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="text-sm bg-transparent"
              placeholder="you@company.com"
            />
          </div>
          <Button type="submit" disabled={sending} className="w-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm h-10">
            {sending ? 'Sending...' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthPage>
  );
}
