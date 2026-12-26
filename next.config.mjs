/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains',
  },
];

const nextConfig = {
  poweredByHeader: false,
  // automatic memoisation: fewer re-renders, smoother scrolling on phones
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  // old article links (search results, shares, bookmarks) keep working
  async redirects() {
    return [
      { source: '/posts', destination: '/articles', permanent: true },
      { source: '/posts/:slug', destination: '/articles/:slug', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Proxy mode: forward /api/* to the server so the browser only ever talks
  // to this website. Off unless NEXT_PUBLIC_API_PROXY=1.
  async rewrites() {
    const server = process.env.NEXT_PUBLIC_SERVER_URL;
    if (process.env.NEXT_PUBLIC_API_PROXY !== '1' || !server) return [];
    return [{ source: '/api/:path*', destination: `${server}/api/:path*` }];
  },
};

export default nextConfig;
