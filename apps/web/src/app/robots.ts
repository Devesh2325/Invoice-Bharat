import type { MetadataRoute } from 'next';
import { resolveRequestSiteUrl } from '@/lib/seo/request-origin';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveRequestSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/dashboard/', '/edit/', '/history/', '/onboarding/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
