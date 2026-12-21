import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // Minimal server bundle for the Docker image only (the Dockerfile sets BUILD_STANDALONE).
  // Hosts that run `next start` themselves, such as Hostinger, need the normal build.
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  images: {
    localPatterns: [
      {
        pathname: '/media/**',
      },
    ],
    formats: ['image/webp'], // AVIF is much heavier to generate
    minimumCacheTTL: 31536000, // generate each image size once
    deviceSizes: [640, 750, 828, 1080, 1200, 1920], // no 2048 / 3840 variants
  },
  experimental: {
    cpus: 4, // limits build workers
  },
  // Files in public/media only change with a deploy, so browsers and a CDN such as
  // Cloudflare may keep them for a day (not longer: a renamed file must show up).
  headers: async () => [
    {
      source: '/media/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
    },
  ],
  // the catalogue moved to /shop
  redirects: async () => [
    { source: '/products', destination: '/shop', permanent: true },
    // Old homepage drafts; version 2 is now the homepage.
    { source: '/home', destination: '/', permanent: true },
    { source: '/home-v2', destination: '/', permanent: true },
    { source: '/home-v3', destination: '/', permanent: true },
  ],
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default nextConfig
