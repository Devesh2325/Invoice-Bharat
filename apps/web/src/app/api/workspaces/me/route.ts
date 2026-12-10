import type { NextRequest } from 'next/server';
import { WORKSPACE_COOKIE, getSessionSecret, readWorkspaceSession } from '@/lib/auth/admin-session';
import { handleErrors, isRateLimited, json, rateLimitedJson } from '@/lib/server/api-helpers';
import { getWorkspace, toPublicConfig } from '@/lib/server/workspaces';

export const dynamic = 'force-dynamic';

/**
 * Verifies the active server-signed workspace session cookie without exposing
 * any password hashes or admin tokens.
 */
export async function GET(request: NextRequest) {
  if (isRateLimited(request, 'workspace-me-get', 120, 60 * 1000)) {
    return rateLimitedJson('Too many requests.', 60);
  }
  const secret = getSessionSecret();
  const workspaceId = await readWorkspaceSession(request.cookies.get(WORKSPACE_COOKIE)?.value, secret);
  if (!workspaceId) {
    return json({ authenticated: false, workspace: null }, 401, { 'Cache-Control': 'no-store' });
  }

  return handleErrors(async () => {
    const workspace = await getWorkspace(workspaceId);
    if (!workspace || workspace.status !== 'active') {
      return json({ authenticated: false, workspace: null }, 401, { 'Cache-Control': 'no-store' });
    }
    return json(
      {
        authenticated: true,
        workspace: toPublicConfig(workspace),
      },
      200,
      { 'Cache-Control': 'no-store' }
    );
  });
}
