/**
 * City gap pages (Haik approved Dec 30, 2026, 7:27 AM PT, via Chief): the 68 service x city
 * pages for 13 San Gabriel Valley cities that the Oct 10 SEO cleanup retired as thin
 * template copies (src/lib/seo-cleanup.ts) come back as hand-written, city-specific pages.
 *
 * Each entry replaces the generic combo template copy with its own intro, local sections
 * (utility, permit office, housing stock, neighborhoods), FAQs and an optional real review
 * already shown elsewhere on the site. Pure data, no DB/server imports.
 *
 * Batch 1 is live (CITY_GAP_LIVE_PATHS). Later batches are preview only (CITY_GAP_PREVIEW_PATHS):
 * getCityGapPage() returns them only when cityGapPagesEnabled() (Vercel preview deployments),
 * and on production those paths stay in RETIRED_COMBOS and keep 301ing.
 * Every path here must be in exactly one of the two lists (tests/int/city-gap-pages.int.spec.ts).
 *
 * Photos: optional real job photos (public/job-photos), captions must match the picture and
 * never name a city, client or address. Omit the field for no photo block.
 */
import type { GridPhoto } from '@/components/sections/PhotoGrid'
import { CITY_GAP_LIVE_PATHS, CITY_GAP_PREVIEW_PATHS, cityGapPagesEnabled } from '@/lib/seo-cleanup'

import batch1 from './batch-1.json'
import batch2 from './batch-2.json'

export type CityGapReview = { quote: string; name: string; source: 'Google' | 'Yelp' }

export type CityGapSection = { heading: string; body: string }

export type CityGapPage = {
  /** Live path, e.g. /electrical-repairs-sierra-madre-ca/ */
  path: string
  serviceSlug: string
  citySlug: string
  cityName: string
  metaTitle: string
  metaDescription: string
  /** Hero subheading (plain text). */
  subheading: string
  /** Markdown. */
  intro: string
  sections: CityGapSection[]
  faqs: { question: string; answer: string }[]
  review?: CityGapReview | null
  /** Optional heading for the review block. */
  reviewHeading?: string | null
  /** Optional real job photos, shown in a "Recent work by our crew" grid. */
  photos?: GridPhoto[]
}

const ALL: CityGapPage[] = [...(batch1 as CityGapPage[]), ...(batch2 as CityGapPage[])]

const BY_PATH: ReadonlyMap<string, CityGapPage> = new Map(ALL.map((p) => [p.path, p]))

/** Hand-written page for a combo path, or null (preview-only paths are null on production). */
export function getCityGapPage(path: string): CityGapPage | null {
  const live = CITY_GAP_LIVE_PATHS.includes(path)
  if (!live && !(cityGapPagesEnabled() && CITY_GAP_PREVIEW_PATHS.includes(path))) return null
  return BY_PATH.get(path) ?? null
}

/** All pages, ungated (tests and tooling). */
export function listCityGapPages(): readonly CityGapPage[] {
  return ALL
}
