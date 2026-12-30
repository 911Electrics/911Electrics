/**
 * City gap pages (Haik approved Dec 30, 2026, 7:27 AM PT, via Chief): the 68 service x city
 * pages for 13 San Gabriel Valley cities that the Oct 10 SEO cleanup retired as thin
 * template copies (src/lib/seo-cleanup.ts) come back as hand-written, city-specific pages.
 *
 * Each entry replaces the generic combo template copy with its own intro, local sections
 * (utility, permit office, housing stock, neighborhoods), FAQs and an optional real review
 * already shown elsewhere on the site. Pure data, no DB/server imports.
 *
 * PREVIEW ONLY: getCityGapPage() returns null unless cityGapPagesEnabled() (Vercel preview
 * deployments), and on production the same paths stay in RETIRED_COMBOS and keep 301ing.
 * Every path here must be listed in CITY_GAP_REBUILT_PATHS (tests/int/city-gap-pages.int.spec.ts).
 */
import { cityGapPagesEnabled } from '@/lib/seo-cleanup'

import batch1 from './batch-1.json'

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
}

const ALL: CityGapPage[] = [...(batch1 as CityGapPage[])]

const BY_PATH: ReadonlyMap<string, CityGapPage> = new Map(ALL.map((p) => [p.path, p]))

/** Hand-written page for a combo path, or null (always null on production). */
export function getCityGapPage(path: string): CityGapPage | null {
  if (!cityGapPagesEnabled()) return null
  return BY_PATH.get(path) ?? null
}

/** All pages, ungated (tests and tooling). */
export function listCityGapPages(): readonly CityGapPage[] {
  return ALL
}
