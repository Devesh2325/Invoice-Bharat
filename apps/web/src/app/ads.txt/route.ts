import { NextResponse } from 'next/server';
import { generateAdsTxtContent } from '@/config/ads';

export const dynamic = 'force-dynamic';

/**
 * Serves /ads.txt dynamically from NEXT_PUBLIC_ADSENSE_CLIENT_ID,
 * emitting a safe commented placeholder until a publisher ID is configured.
 */
export async function GET() {
  return new NextResponse(generateAdsTxtContent(), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
