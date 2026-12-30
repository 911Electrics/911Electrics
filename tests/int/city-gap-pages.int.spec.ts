import { existsSync } from 'node:fs'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { listCityGapPages } from '@/content/city-gap-pages'
import { CITY_GAP_LIVE_PATHS, CITY_GAP_PREVIEW_PATHS, SGV_RETIRED_COMBOS } from '@/lib/seo-cleanup'
import { serviceCityPath } from '@/lib/service-city'

const pages = listCityGapPages()
const SERVICES = [
  'electrical-repairs-los-angeles-ca',
  'electrical-panel-upgrades-los-angeles-ca',
  'ev-charger-installation-los-angeles-ca',
  'new-construction-electrical-los-angeles-ca',
  'lighting-installation-upgrades-los-angeles-ca',
  'emergency-electrician-los-angeles-ca',
]

describe('city gap pages: content', () => {
  it('paths match their service and city, are unique, and each is in exactly one list', () => {
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length)
    expect(CITY_GAP_LIVE_PATHS.filter((p) => CITY_GAP_PREVIEW_PATHS.includes(p))).toEqual([])
    expect([...CITY_GAP_LIVE_PATHS, ...CITY_GAP_PREVIEW_PATHS].sort()).toEqual(
      pages.map((p) => p.path).sort(),
    )
    for (const p of pages) {
      expect(SERVICES).toContain(p.serviceSlug)
      expect(serviceCityPath(p.serviceSlug, p.citySlug)).toBe(p.path)
      expect(SGV_RETIRED_COMBOS[p.path], p.path).toBe(`/${p.citySlug}/`)
    }
  })

  it('has unique titles and descriptions within SERP limits', () => {
    expect(new Set(pages.map((p) => p.metaTitle)).size).toBe(pages.length)
    expect(new Set(pages.map((p) => p.metaDescription)).size).toBe(pages.length)
    for (const p of pages) {
      expect(p.metaTitle.length, p.path).toBeLessThanOrEqual(60)
      expect(p.metaDescription.length, p.path).toBeLessThanOrEqual(160)
    }
  })

  it('follows the copy rules: no em dashes, no mast/solar/patching/paint wording', () => {
    for (const p of pages) {
      const text = JSON.stringify(p)
      expect(text, p.path).not.toMatch(/\u2014/)
      expect(text, p.path).not.toMatch(/\bmast\b|solar|patch|paint/i)
      expect(text, p.path).toContain(p.cityName)
    }
  })

  it('emergency pages carry the same hidden review count as the other emergency pages', () => {
    for (const p of pages.filter((x) => x.serviceSlug === 'emergency-electrician-los-angeles-ca')) {
      expect(p.metaDescription).toContain('5.0 on Google (86 reviews)')
    }
  })

  it('every page has local sections and FAQs', () => {
    for (const p of pages) {
      expect(p.sections.length, p.path).toBeGreaterThanOrEqual(3)
      expect(p.faqs.length, p.path).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('city gap pages: photos', () => {
  const CITY_WORDS =
    /pasadena|sierra madre|san marino|monrovia|alhambra|duarte|el monte|temple city|monterey park|san gabriel|baldwin park|montebello|rosemead|los angeles|burbank|glendale|altadena/i
  it('photos exist in public/, have sizes, and captions never name a city', () => {
    for (const p of pages) {
      for (const ph of p.photos ?? []) {
        expect(ph.url, p.path).toMatch(/^\/job-photos\/[a-z0-9-]+\.webp$/)
        expect(existsSync(path.join(process.cwd(), 'public', ph.url)), ph.url).toBe(true)
        expect(ph.width).toBeGreaterThan(0)
        expect(ph.height).toBeGreaterThan(0)
        expect(ph.caption, p.path).not.toMatch(CITY_WORDS)
        expect(ph.caption, p.path).not.toMatch(/\u2014|solar|\bmast\b/i)
      }
    }
  })

  it('batch 1 pages all have photos', () => {
    for (const p of pages.filter((x) => CITY_GAP_LIVE_PATHS.includes(x.path))) {
      expect(p.photos?.length ?? 0, p.path).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('city gap pages: live and preview gates', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  const live = pages.filter((p) => CITY_GAP_LIVE_PATHS.includes(p.path))
  const previewOnly = pages.filter((p) => CITY_GAP_PREVIEW_PATHS.includes(p.path))

  async function load(env: string) {
    vi.stubEnv('VERCEL_ENV', env)
    vi.resetModules()
    return {
      cleanup: await import('@/lib/seo-cleanup'),
      content: await import('@/content/city-gap-pages'),
      sc: await import('@/lib/service-city'),
    }
  }

  for (const env of ['production', 'preview']) {
    it(`${env}: live batch paths stop 301ing, render, and hubs link to them`, async () => {
      const { cleanup, content, sc } = await load(env)
      const sources = new Set(cleanup.cleanupRedirects().map((r) => r.source))
      expect(live).toHaveLength(23)
      for (const p of live) {
        expect(cleanup.RETIRED_COMBOS[p.path], p.path).toBeUndefined()
        expect(sources.has(p.path), p.path).toBe(false)
        expect(content.getCityGapPage(p.path)?.path).toBe(p.path)
        expect(sc.hubServiceHref(p.serviceSlug, p.citySlug)).toBe(p.path)
      }
    })
  }

  it('production: preview-only paths and every other retired combo still 301', async () => {
    const { cleanup, content, sc } = await load('production')
    expect(cleanup.cityGapPagesEnabled()).toBe(false)
    const sources = new Set(cleanup.cleanupRedirects().map((r) => r.source))
    for (const p of previewOnly) {
      expect(cleanup.RETIRED_COMBOS[p.path], p.path).toBe(`/${p.citySlug}/`)
      expect(sources.has(p.path), p.path).toBe(true)
      expect(content.getCityGapPage(p.path)).toBeNull()
      expect(sc.hubServiceHref(p.serviceSlug, p.citySlug)).toBe(`/${p.serviceSlug}/`)
    }
    for (const path of Object.keys(SGV_RETIRED_COMBOS).filter(
      (x) => !CITY_GAP_LIVE_PATHS.includes(x),
    )) {
      expect(sources.has(path), path).toBe(true)
    }
    expect(Object.keys(cleanup.RETIRED_COMBOS)).toHaveLength(72 - live.length)
  })

  it('preview: preview-only paths render too', async () => {
    const { cleanup, content } = await load('preview')
    expect(cleanup.cityGapPagesEnabled()).toBe(true)
    for (const p of previewOnly) {
      expect(cleanup.RETIRED_COMBOS[p.path], p.path).toBeUndefined()
      expect(content.getCityGapPage(p.path)?.path).toBe(p.path)
    }
    expect(Object.keys(cleanup.RETIRED_COMBOS)).toHaveLength(72 - live.length - previewOnly.length)
  })
})
