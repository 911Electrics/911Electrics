import type { PreviewOverride } from '@/content/preview-overrides'
import type { CityNav } from '@/db/types'
import type { CityDetail } from '@/lib/cities'

import {
  PACIFIC_PALISADES_CITY_FAQS,
  PACIFIC_PALISADES_HUB,
  PACIFIC_PALISADES_LOCAL_NOTES,
  PACIFIC_PALISADES_META,
  PACIFIC_PALISADES_NEIGHBORHOODS,
  PACIFIC_PALISADES_PATH,
  PACIFIC_PALISADES_SLUG,
} from './pacific-palisades'

/**
 * Code-managed service-area cities (no cities row). Production reads cities from the shared
 * Supabase table, where any row renders live immediately, so Pacific Palisades was built and
 * reviewed in code on a Vercel preview first (gated to VERCEL_ENV === 'preview'). Haik approved
 * go-live on 2026-12-30 7:44 AM PT, so the gate now returns true everywhere.
 *
 * The helpers merge these cities into the hub resolver, the city lists (header, service areas,
 * nearby-city links, service x city pages) and the sitemap.
 */
export function previewCitiesEnabled(): boolean {
  // Pacific Palisades go-live approved by Haik on 2026-12-30 at 7:44 AM PT, after he reviewed
  // the preview. The city is now on in every environment, including production.
  return true
}

const PACIFIC_PALISADES_ID = -1001

const PACIFIC_PALISADES: CityDetail = {
  id: PACIFIC_PALISADES_ID,
  cityName: 'Pacific Palisades',
  region: null,
  slug: PACIFIC_PALISADES_SLUG,
  pathOverride: null,
  heroHeadingOverride: null,
  introOverride: null,
  localNotes: PACIFIC_PALISADES_LOCAL_NOTES,
  neighborhoods: PACIFIC_PALISADES_NEIGHBORHOODS.map((name, i) => ({ id: `pp-${i + 1}`, name })),
  faqsOverride: PACIFIC_PALISADES_CITY_FAQS,
  meta: { ...PACIFIC_PALISADES_META, image: null },
  plainPunctuation: true,
}

const CITIES: CityDetail[] = [PACIFIC_PALISADES]
const HUBS: Record<string, PreviewOverride> = { [PACIFIC_PALISADES_PATH]: PACIFIC_PALISADES_HUB }

/** Preview-only city by slug, or null (always null on production). */
export function getPreviewCity(slug: string): CityDetail | null {
  if (!previewCitiesEnabled()) return null
  return CITIES.find((c) => c.slug === slug) ?? null
}

/** Compact hub content for a preview-only city path, or null (always null on production). */
export function getPreviewCityHub(path: string): PreviewOverride | null {
  if (!previewCitiesEnabled()) return null
  return HUBS[path] ?? null
}

/** Hub paths of preview-only cities, for the sitemap (empty on production). */
export function previewCityPaths(): string[] {
  if (!previewCitiesEnabled()) return []
  return CITIES.map((c) => `/${c.slug}/`)
}

/**
 * Insert preview-only cities into a DB city list (ordered by name) without reordering the
 * existing rows. Returns the list unchanged on production.
 */
export function withPreviewCityNavs(cities: CityNav[]): CityNav[] {
  if (!previewCitiesEnabled()) return cities
  const out = [...cities]
  for (const c of CITIES) {
    if (out.some((x) => x.slug === c.slug)) continue
    const nav: CityNav = { id: c.id, cityName: c.cityName, slug: c.slug, pathOverride: c.pathOverride }
    const at = out.findIndex((x) => x.cityName.localeCompare(c.cityName) > 0)
    if (at === -1) out.push(nav)
    else out.splice(at, 0, nav)
  }
  return out
}
