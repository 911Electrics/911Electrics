import type { MediaImage, RichTextData } from '@/db/types'
import type { PostDetail } from '@/lib/posts'

import meta from './sfv-rewiring.meta.json'
import content from './sfv-rewiring.content.json'

/**
 * PREVIEW-ONLY fixture (2026-12-09): lets Haik see the San Fernando Valley rewiring post,
 * including its cost table, on a Vercel preview without writing anything to the production
 * database. Served ONLY when VERCEL_ENV === 'preview'. Production and local dev never serve
 * it. Remove this folder (and the call in getPostBySlug) before merging; do not merge with it.
 */
export function previewFixturePost(slug: string): PostDetail | null {
  if (process.env.VERCEL_ENV !== 'preview') return null
  if (slug !== meta.slug) return null
  const hero: MediaImage = {
    id: -1,
    alt: meta.heroAlt,
    url: '/media/sfv-rewiring-cover-1024x576.webp',
    width: 1024,
    height: 576,
    sizes: {},
  }
  return {
    id: 999001,
    title: meta.title,
    slug: meta.slug,
    content: content as unknown as RichTextData,
    heroImage: hero,
    publishedAt: meta.publishedAt,
    updatedAt: meta.publishedAt,
    categories: [{ id: 1, title: 'Electrical Tips', slug: 'electrical-tips' }],
    meta: { title: meta.metaTitle, description: meta.metaDescription, image: hero },
  }
}
