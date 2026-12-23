import { createSignedToken, getSessionSecret, readSignedToken } from '@/lib/auth/admin-session';
import { WorkspaceIdSchema, getWorkspace, type WorkspaceRecord } from './workspaces';

export const RESET_LINK_MINUTES = 60;
const ROLE = 'password_reset';

// The current password is part of the signing key, so a link stops working once the password changes.
const signingKey = (secret: string, workspace: WorkspaceRecord) => `${secret}:${workspace.ownerPasswordHash}`;

export async function createResetToken(workspace: WorkspaceRecord, now = Date.now()): Promise<string | null> {
  const secret = getSessionSecret();
  if (!secret || !workspace.ownerPasswordHash) return null;
  const signed = await createSignedToken(
    { role: ROLE, wid: workspace.id, exp: now + RESET_LINK_MINUTES * 60 * 1000 },
    signingKey(secret, workspace)
  );
  return `${workspace.id}.${signed}`;
}

/** The workspace a reset link is for, or null if the link is wrong, used or expired. */
export async function readResetToken(token: string, now = Date.now()): Promise<WorkspaceRecord | null> {
  const secret = getSessionSecret();
  const dot = token.indexOf('.');
  const id = token.slice(0, Math.max(0, dot));
  if (!secret || !WorkspaceIdSchema.safeParse(id).success) return null;
  const workspace = await getWorkspace(id);
  if (!workspace?.ownerPasswordHash || workspace.status !== 'active') return null;
  const data = await readSignedToken<{ role?: string; wid?: string }>(token.slice(dot + 1), signingKey(secret, workspace), now);
  return data?.role === ROLE && data.wid === id ? workspace : null;
}
