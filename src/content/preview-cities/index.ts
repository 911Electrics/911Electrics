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
 * Code-managed service-area cities that exist ONLY on Vercel preview deployments.
 *
 * Production reads cities from the shared Supabase table, and any row there renders live
 * immediately, so a city awaiting Haik's review cannot be staged in the DB. Instead the city
 * lives in the repo and is merged into the city lists here, gated on VERCEL_ENV === 'preview'.
 * On production (VERCEL_ENV === 'production') every helper returns nothing, so the hub, the
 * service-city pages, the sitemap entries and the nearby-city links do not exist there.
 *
 * Going live (only after Haik OKs the preview) = remove the gate for that city, or move it to
 * a cities row, in a separate reviewed PR.
 */
export function previewCitiesEnabled(): boolean {
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === 'preview'
  // Local dev / CI only (no VERCEL_ENV): opt in explicitly.
  return process.env.PREVIEW_CITIES === '1'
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
