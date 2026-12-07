/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.BUILD_STANDALONE === 'true' ? { output: 'standalone' } : {}),
  experimental: {
    outputFileTracingIncludes: {
      '/**': ['./prisma/dev.db'],
      '/**/*': ['./prisma/dev.db'],
      '/api/**/*': ['./prisma/dev.db'],
    },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 604800,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/uploads/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/api/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://checkout.razorpay.com https://connect.facebook.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob: https: https://images.unsplash.com https://api.qrserver.com https://barcode.tec-it.com https://*.facebook.com https://*.google.com https://*.google-analytics.com",
              "connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://api.razorpay.com https://connect.facebook.net https://graph.facebook.com https://*.google-analytics.com https://images.unsplash.com",
              "frame-src 'self' https://api.razorpay.com https://*.razorpay.com https://www.facebook.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://api.razorpay.com https://accounts.google.com https://www.facebook.com",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join('; '),
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/clothes',
        destination: '/sarees',
        permanent: false,
      },
      {
        source: '/clothes/:path*',
        destination: '/sarees/:path*',
        permanent: false,
      },
      {
        source: '/coconut-products',
        destination: '/sarees',
        permanent: false,
      },
      {
        source: '/coconut-products/:path*',
        destination: '/sarees',
        permanent: false,
      },
      {
        source: '/cocopeat',
        destination: '/sarees',
        permanent: false,
      },
      {
        source: '/cocopeat/:path*',
        destination: '/sarees',
        permanent: false,
      },
    ]
  },
}

module.exports = nextConfig
