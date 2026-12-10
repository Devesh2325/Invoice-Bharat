import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { clientIp, csrfForbidden, handleErrors, isRateLimited, isSameOriginRequest, json, rateLimitedJson, setWorkspaceCookie } from '@/lib/server/api-helpers';
import { PasswordHashSchema, WorkspaceIdSchema, findByEmail, getWorkspace, saveWorkspace, toPublicConfig } from '@/lib/server/workspaces';
import { verifySignupBotCheck } from '@/lib/security/bot-protection';

const RegisterSchema = z.object({
  id: WorkspaceIdSchema,
  name: z.string().trim().min(1).max(120),
  ownerEmail: z.string().trim().email().max(200).transform((value) => value.toLowerCase()),
  ownerPasswordHash: PasswordHashSchema,
  website: z.string().max(200).optional(),
  formLoadedAtMs: z.number().finite().optional(),
  captchaToken: z.string().max(4000).optional(),
});

/** Public, so a signup always starts on the free plan with no white-label, whatever the request says. */
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return csrfForbidden();
  if (isRateLimited(request, 'register', 10, 60 * 60 * 1000)) {
    return rateLimitedJson('Too many signups. Please try again later.', 300);
  }
  const parsed = RegisterSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Please check your details.' }, 400);

  const botCheck = await verifySignupBotCheck({
    website: parsed.data.website,
    formLoadedAtMs: parsed.data.formLoadedAtMs,
    captchaToken: parsed.data.captchaToken,
    turnstileSecret: process.env.TURNSTILE_SECRET_KEY,
    remoteIp: clientIp(request),
  });
  if (!botCheck.allowed) {
    return json({ error: 'Automated signup verification failed. Please retry from the signup form.' }, 400);
  }

  return handleErrors(async () => {
    const { website: _w, formLoadedAtMs: _t, captchaToken: _c, ...workspaceInput } = parsed.data;
    if (await findByEmail(workspaceInput.ownerEmail)) {
      return json({ error: 'An account with this email already exists. Please sign in instead.' }, 409);
    }
    if (await getWorkspace(workspaceInput.id)) return json({ error: 'Please try again.' }, 409);
    const now = new Date().toISOString();
    const workspace = {
      ...workspaceInput,
      plan: 'starter' as const,
      status: 'active' as const,
      isWhiteLabel: false,
      branding: {},
      createdAt: now,
      updatedAt: now,
    };
    await saveWorkspace(workspace);
    return setWorkspaceCookie(json({ workspace: toPublicConfig(workspace) }, 201), workspace.id);
  });
}
