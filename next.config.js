/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    const development = process.env.NODE_ENV === 'development';
    const applicationPolicy = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'" + (development ? " 'unsafe-eval'" : ''),
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://images.squarespace-cdn.com",
      "font-src 'self' data:",
      "connect-src 'self'" + (development ? ' ws: wss:' : ''),
      "frame-src 'none'", "object-src 'none'", "base-uri 'self'",
      "form-action 'self'", "frame-ancestors 'self'",
    ].join('; ');
    return [{
      source: '/teacher-training/ytt-200-hour/apply',
      headers: [
        { key: 'Content-Security-Policy', value: applicationPolicy },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.squarespace-cdn.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
