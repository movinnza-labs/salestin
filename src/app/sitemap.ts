import type { MetadataRoute } from 'next'

import { getCategories, getPages, getPostSlugs, getProducts, getRanges } from '@/lib/content'
import { siteUrl } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...getPages()
      .filter((p) => !p.hideFromSearch)
      .map((p) => ({ url: `${siteUrl}${p.slug === 'home' ? '' : `/${p.slug}`}`, lastModified: p.updatedAt })),
    { url: `${siteUrl}/shop` },
    ...getRanges().map((r) => ({ url: `${siteUrl}/ranges/${r.slug}`, lastModified: r.updatedAt })),
    ...getCategories().map((c) => ({ url: `${siteUrl}/collections/${c.slug}`, lastModified: c.updatedAt })),
    ...getProducts().map((p) => ({ url: `${siteUrl}/products/${p.slug}`, lastModified: p.updatedAt })),
    { url: `${siteUrl}/blog` },
    ...getPostSlugs().map((slug) => ({ url: `${siteUrl}/blog/${slug}` })),
  ]
}
