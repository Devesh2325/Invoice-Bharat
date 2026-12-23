import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { hashPassword } from '@/lib/auth/password';
import { csrfForbidden, handleErrors, isRateLimited, isSameOriginRequest, json, rateLimitedJson } from '@/lib/server/api-helpers';
import { readResetToken } from '@/lib/server/password-reset';
import { saveWorkspace } from '@/lib/server/workspaces';

const ResetSchema = z.object({
  token: z.string().min(20).max(1000),
  password: z.string().min(8).max(500),
});

/** Sets a new password for whoever holds a valid link from the reset email. */
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return csrfForbidden();
  if (isRateLimited(request, 'reset-password', 20, 15 * 60 * 1000)) {
    return rateLimitedJson('Too many attempts. Please try again in a few minutes.', 300);
  }
  const parsed = ResetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Your password needs at least 8 characters.' }, 400);
  return handleErrors(async () => {
    const workspace = await readResetToken(parsed.data.token);
    if (!workspace) {
      return json({ error: 'This link has expired or was already used. Please ask for a new one.' }, 400);
    }
    await saveWorkspace({
      ...workspace,
      ownerPasswordHash: await hashPassword(parsed.data.password),
      updatedAt: new Date().toISOString(),
    });
    return json({ email: workspace.ownerEmail });
  });
}
