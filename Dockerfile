# Production image for the SELESTIN Professional website (Next.js, content in src/content/*.json).
# Debian slim, not Alpine: on Alpine, sharp keeps freed memory and the container keeps growing.
FROM node:22-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# ── dependencies ────────────────────────────────────────────────────────────────
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

# ── build ───────────────────────────────────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# inlined into the pages at build time (canonical URLs, sitemap, Open Graph)
ARG NEXT_PUBLIC_SERVER_URL
ENV BUILD_STANDALONE=true
RUN pnpm build

# ── runtime: only the standalone server ────────────────────────────────────────
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    # fewer glibc memory arenas: stops native memory growth from sharp
    MALLOC_ARENA_MAX=2

RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 --gid nodejs nextjs

# public/ includes the product images and video (public/media)
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
