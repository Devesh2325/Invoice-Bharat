/** @type {import('next').NextConfig} */
const commonSecurityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

const nextConfig = {
  transpilePackages: ['@invoice/core', '@invoice/theme', '@invoice/api', '@invoice/ui'],
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async redirects() {
    return [{ source: '/developers', destination: '/dashboard/developers', permanent: false }];
  },
  async headers() {
    return [
      {
        source: '/((?!embed$).*)',
        headers: [...commonSecurityHeaders, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      {
        source: '/embed',
        headers: commonSecurityHeaders,
      },
      {
        source: '/api/:path*',
        headers: [
          ...commonSecurityHeaders,
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
