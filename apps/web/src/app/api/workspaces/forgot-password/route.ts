import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSiteUrl, siteConfig } from '@/config/site';
import { csrfForbidden, handleErrors, isRateLimited, isSameOriginRequest, json, rateLimitedJson } from '@/lib/server/api-helpers';
import { isEmailConfigured, sendEmail } from '@/lib/server/email';
import { RESET_LINK_MINUTES, createResetToken } from '@/lib/server/password-reset';
import { findByEmail } from '@/lib/server/workspaces';

const ForgotSchema = z.object({ email: z.string().trim().toLowerCase().email().max(200) });

/** Emails a reset link. The reply is the same whether or not the account exists. */
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return csrfForbidden();
  const parsed = ForgotSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Please enter a valid email address.' }, 400);
  const window = 15 * 60 * 1000;
  if (isRateLimited(request, `forgot-password:${parsed.data.email}`, 3, window) || isRateLimited(request, 'forgot-password', 20, window)) {
    return rateLimitedJson('Too many attempts. Please try again in a few minutes.', 300);
  }
  if (!isEmailConfigured()) {
    return json({ error: 'Password reset emails are not set up yet. Please contact us and we will help.', code: 'email_not_configured' }, 503);
  }
  return handleErrors(async () => {
    const workspace = await findByEmail(parsed.data.email);
    const token = workspace?.status === 'active' ? await createResetToken(workspace) : null;
    if (workspace && token) {
      // The link uses the configured site address, never the request's, which a sender could fake.
      // The token is after the #, so it stays out of server logs.
      const link = `${getSiteUrl()}/reset-password#${token}`;
      await sendEmail({
        to: workspace.ownerEmail,
        subject: `Reset your ${siteConfig.brandName} password`,
        text: `Someone asked to reset the password for your ${siteConfig.brandName} workspace.\n\nChoose a new password here:\n${link}\n\nThis link works once and expires in ${RESET_LINK_MINUTES} minutes. If you didn't ask for this, you can ignore this email.`,
      });
    }
    return json({ ok: true });
  });
}
