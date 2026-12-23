'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthError, AuthPage } from './auth-page';

/** Sign-in falls back to accounts kept in this browser, so the old password must stop working there too. */
function forgetSavedPassword(email: string) {
  try {
    const users = JSON.parse(window.localStorage.getItem('billcraft_registered_users') || '[]') as { email?: string }[];
    window.localStorage.setItem(
      'billcraft_registered_users',
      JSON.stringify(users.map((user) => (user.email === email ? { ...user, password: '' } : user)))
    );
  } catch {}
}

export function ResetPasswordClient() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(window.location.hash.slice(1));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch('/api/workspaces/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || 'Something went wrong. Please try again.');
        return;
      }
      forgetSavedPassword(body.email);
      setDone(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthPage title="Choose a new password" intro="Use at least 8 characters.">
      {error && <AuthError>{error}</AuthError>}
      {done ? (
        <p role="status" className="text-sm text-slate-700 dark:text-slate-300">
          Your password has been changed. You can sign in now.
        </p>
      ) : token === '' ? (
        <p className="text-sm text-slate-700 dark:text-slate-300">
          This link is not complete.{' '}
          <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
            Ask for a new link
          </Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              New password
            </label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-sm bg-transparent"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Type it again
            </label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="text-sm bg-transparent"
            />
          </div>
          <Button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm h-10">
            {saving ? 'Saving...' : 'Save new password'}
          </Button>
        </form>
      )}
    </AuthPage>
  );
}
