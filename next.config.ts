import type { NextConfig } from 'next'

const isMobileBuild = process.env.NEXT_PUBLIC_BUILD_TARGET === 'mobile' || process.env.CAPACITOR_BUILD === 'true';

const nextConfig: NextConfig = {
  output: isMobileBuild ? "export" : "standalone",
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ]
  },
  allowedDevOrigins: [
    "preview-chat-4567787b-6e66-4901-a1e5-73353df71a51.space.z.ai",
    ".space.z.ai",
  ],
};

export default nextConfig;
