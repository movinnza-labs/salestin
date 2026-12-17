import { notFound } from 'next/navigation'

import { BlogList, blogPageHref } from '@/components/BlogList'
import { getPosts } from '@/lib/content'
import { buildMetadata } from '@/lib/seo'

type Props = { params: Promise<{ page: string }> }

// pages 2, 3… (page 1 is /blog)
export const generateStaticParams = () =>
  Array.from({ length: getPosts().totalPages - 1 }, (_, i) => ({ page: String(i + 2) }))

const pageNumber = (value: string) => (/^[2-9]$|^[1-9]d+$/.test(value) ? Number(value) : null)

export async function generateMetadata({ params }: Props) {
  const n = pageNumber((await params).page)
  if (!n) return {}
  return buildMetadata({
    fallbackTitle: `Blog — page ${n}`,
    fallbackDescription: 'Hair care, skin care and salon tips from SELESTIN Professional.',
    path: blogPageHref(n),
  })
}

export default async function BlogPagePaginated({ params }: Props) {
  const n = pageNumber((await params).page)
  if (!n) notFound()
  return <BlogList page={n} />
}
