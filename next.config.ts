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
    // The photos in public/media are already prepared at web sizes, so they are served as-is.
    // On-the-fly resizing failed on shared hosting (Hostinger): some sizes returned 404 and the
    // CDN kept serving the broken copy. Serving the files directly also avoids recompressing them.
    unoptimized: true,
    localPatterns: [
      {
        pathname: '/media/**',
      },
    ],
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
