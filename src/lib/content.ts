import 'server-only'

import bannersData from '@/content/banners.json'
import categoriesData from '@/content/categories.json'
import footerData from '@/content/footer.json'
import headerData from '@/content/header.json'
import mediaData from '@/content/media.json'
import pagesData from '@/content/pages.json'
import postsData from '@/content/posts.json'
import productsData from '@/content/products.json'
import rangesData from '@/content/ranges.json'
import siteSettingsData from '@/content/site-settings.json'
import type {
  Banner,
  Footer,
  Header,
  Media,
  Page,
  Post,
  Product,
  ProductCategory,
  Range,
  SiteSetting,
} from '@/content/types'

/*
 * Site content lives in src/content/*.json. In those files images are referenced by
 * file name (served from public/media) and products, ranges, categories, pages and posts
 * by slug. They are resolved here, once at build time, into the objects components use.
 */

type Doc = { slug: string }
type MediaEntry = {
  id: number
  alt: string
  mimeType?: string
  width?: number
  height?: number
  focalX?: number
  focalY?: number
  sizes: Record<string, { filename: string; width?: number; height?: number }>
}

// upload fields hold a media file name; these hold a slug (or a list of slugs)
const MEDIA_FIELDS = new Set(['image', 'detailImage', 'defaultOgImage', 'coverImage', 'media', 'videoPoster', 'before', 'after'])

const mediaUrl = (filename: string) => `/media/${filename}`

const media = new Map<string, Media>(
  Object.entries(mediaData as Record<string, MediaEntry>).map(([filename, m]) => [
    filename,
    {
      ...m,
      filename,
      mimeType: m.mimeType ?? 'image/jpeg',
      url: mediaUrl(filename),
      sizes: Object.fromEntries(Object.entries(m.sizes).map(([name, s]) => [name, { ...s, url: mediaUrl(s.filename) }])),
    } as Media,
  ]),
)

const lookup = <T>(map: Map<string, T>, key: string, what: string): T => {
  const found = map.get(key)
  if (!found) throw new Error(`[content] Unknown ${what} "${key}" — check src/content/*.json`)
  return found
}

const bySlug = <T extends Doc>(docs: T[]) => new Map(docs.map((d) => [d.slug, d]))

// Filled in dependency order below: categories, ranges → products → pages, posts, banners, globals.
const resolved = {
  categories: new Map<string, ProductCategory>(),
  ranges: new Map<string, Range>(),
  products: new Map<string, Product>(),
}
const RELATIONS: Record<string, { map: Map<string, unknown>; what: string }> = {
  category: { map: resolved.categories, what: 'category' },
  categories: { map: resolved.categories, what: 'category' },
  range: { map: resolved.ranges, what: 'range' },
  ranges: { map: resolved.ranges, what: 'range' },
  products: { map: resolved.products, what: 'product' },
}
// links only need the target's slug, so they point at the raw documents
const linkTargets: Record<string, Map<string, Doc>> = {
  pages: bySlug(pagesData as Doc[]),
  products: bySlug(productsData as Doc[]),
  'product-categories': bySlug(categoriesData as Doc[]),
  ranges: bySlug(rangesData as Doc[]),
  posts: bySlug(postsData as Doc[]),
}

const resolve = (value: unknown, key = ''): unknown => {
  if (Array.isArray(value)) {
    const rel = RELATIONS[key]
    if (rel) return value.map((slug: string) => lookup(rel.map, slug, rel.what))
    return value.map((v) => resolve(v))
  }
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>
    // link to another document: { relationTo, value: slug | null }. A null or unknown target
    // (e.g. an unpublished page) stays null, and the link is not shown.
    if (typeof o.relationTo === 'string' && 'value' in o && (o.value === null || typeof o.value === 'string')) {
      return { relationTo: o.relationTo, value: (o.value && linkTargets[o.relationTo]?.get(o.value)) ?? null }
    }
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, resolve(v, k)]))
  }
  if (typeof value === 'string') {
    if (MEDIA_FIELDS.has(key)) return lookup(media, value, 'image')
    const rel = RELATIONS[key]
    if (rel) return lookup(rel.map, value, rel.what)
  }
  return value
}

const resolveAll = <T extends Doc>(docs: unknown[], into?: Map<string, T>) =>
  docs.map((d) => {
    const doc = resolve(d) as T
    into?.set(doc.slug, doc)
    return doc
  })

const bySortOrder = <T extends { sortOrder?: number | null }>(a: T, b: T) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)

const categories = resolveAll<ProductCategory>(categoriesData, resolved.categories).sort(bySortOrder)
const ranges = resolveAll<Range>(rangesData, resolved.ranges).sort(bySortOrder)
const products = resolveAll<Product>(productsData, resolved.products).sort(bySortOrder)
const pages = bySlug(resolveAll<Page>(pagesData))
const posts = resolveAll<Post>(postsData).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
const banners = (bannersData as unknown[]).map((b) => resolve(b) as Banner).sort(bySortOrder)

const globals = {
  'site-settings': resolve(siteSettingsData) as SiteSetting,
  header: resolve(headerData) as Header,
  footer: resolve(footerData) as Footer,
}

export const getGlobal = <T extends keyof typeof globals>(slug: T): (typeof globals)[T] => globals[slug]

export const getPages = (): Page[] => [...pages.values()]

export const getPageBySlug = (slug: string): Page | null => pages.get(slug) ?? null

export const getPageSlugs = (): string[] => [...pages.keys()].filter((s) => s !== 'home')

export const getCategories = (): ProductCategory[] => categories

export const getCategoryBySlug = (slug: string): ProductCategory | null => resolved.categories.get(slug) ?? null

export const getRanges = (): Range[] => ranges

export const getRangeBySlug = (slug: string): Range | null => resolved.ranges.get(slug) ?? null

type ProductQuery = {
  categoryId?: number
  rangeId?: number
  featured?: boolean
  ids?: number[]
  excludeId?: number
  limit?: number
}

const idOf = (ref: number | { id: number } | null | undefined) => (ref && typeof ref === 'object' ? ref.id : ref)

export const getProducts = ({ categoryId, rangeId, featured, ids, excludeId, limit = 100 }: ProductQuery = {}): Product[] => {
  // hand-picked lists keep the editor's order
  if (ids) {
    return ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, limit)
  }
  return products
    .filter(
      (p) =>
        (!categoryId || idOf(p.category) === categoryId) &&
        (!rangeId || idOf(p.range) === rangeId) &&
        (!featured || p.featured) &&
        (!excludeId || p.id !== excludeId),
    )
    .slice(0, limit)
}

export const getProductBySlug = (slug: string): Product | null => resolved.products.get(slug) ?? null

/**
 * Active banners of one placement whose optional start/end dates include today.
 * Pages are built ahead of time, so dates are checked when the site is built.
 */
export const getBanners = (placement: Banner['placement']): Banner[] => {
  const now = new Date().toISOString()
  return banners.filter(
    (b) =>
      b.placement === placement &&
      b.active !== false &&
      (!b.startsAt || b.startsAt <= now) &&
      (!b.endsAt || b.endsAt > now),
  )
}

export const POSTS_PER_PAGE = 9

export const getPosts = (page = 1) => ({
  docs: posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE),
  totalPages: Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE)),
})

export const getPostBySlug = (slug: string): Post | null => posts.find((p) => p.slug === slug) ?? null

export const getPostSlugs = (): string[] => posts.map((p) => p.slug)
