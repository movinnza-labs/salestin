import { BlogList } from '@/components/BlogList'
import { buildMetadata } from '@/lib/seo'

export const generateMetadata = () =>
  buildMetadata({
    fallbackTitle: 'Blog',
    fallbackDescription: 'Hair care, skin care and salon tips from SELESTIN Professional.',
    path: '/blog',
  })

export default function BlogPage() {
  return <BlogList page={1} />
}
