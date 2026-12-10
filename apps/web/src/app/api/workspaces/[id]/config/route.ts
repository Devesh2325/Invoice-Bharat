import { NextResponse, type NextRequest } from 'next/server';
import { handleErrors, isRateLimited, json, rateLimitedJson } from '@/lib/server/api-helpers';
import { WorkspaceIdSchema, getWorkspace, toPublicConfig } from '@/lib/server/workspaces';

export const dynamic = 'force-dynamic';

/**
 * Plan, status and branding for one workspace, read by its owner's browser and by shared invoice
 * pages. Shared pages have no sign-in, so nothing here is private: no password hash is returned.
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  if (isRateLimited(request, 'workspace-config-get', 60, 60 * 1000)) {
    return rateLimitedJson('Too many requests. Please try again shortly.', 60);
  }
  const id = WorkspaceIdSchema.safeParse(params.id);
  if (!id.success) return json({ error: 'Invalid workspace.' }, 400);
  return handleErrors(async () => {
    const workspace = await getWorkspace(id.data);
    if (!workspace) return json({ error: 'Workspace not found.' }, 404);
    const { ownerEmail: _email, ...config } = toPublicConfig(workspace);
    return NextResponse.json({ workspace: config }, { headers: { 'Cache-Control': 'no-store' } });
  });
}
