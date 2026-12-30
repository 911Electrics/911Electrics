import { afterEach, describe, expect, it, vi } from 'vitest'

import { listCityGapPages } from '@/content/city-gap-pages'
import { CITY_GAP_REBUILT_PATHS, SGV_RETIRED_COMBOS } from '@/lib/seo-cleanup'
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
  it('paths match their service and city, are unique, and are the gated rebuilt list', () => {
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length)
    expect([...CITY_GAP_REBUILT_PATHS].sort()).toEqual(pages.map((p) => p.path).sort())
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

describe('city gap pages: preview-only gate', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('production: every rebuilt path still 301s and no page renders', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.resetModules()
    const cleanup = await import('@/lib/seo-cleanup')
    const content = await import('@/content/city-gap-pages')
    const sc = await import('@/lib/service-city')
    expect(cleanup.cityGapPagesEnabled()).toBe(false)
    const sources = new Set(cleanup.cleanupRedirects().map((r) => r.source))
    for (const p of pages) {
      expect(cleanup.RETIRED_COMBOS[p.path], p.path).toBe(`/${p.citySlug}/`)
      expect(sources.has(p.path), p.path).toBe(true)
      expect(content.getCityGapPage(p.path)).toBeNull()
      expect(sc.hubServiceHref(p.serviceSlug, p.citySlug)).toBe(`/${p.serviceSlug}/`)
    }
  })

  it('preview: rebuilt paths stop 301ing, render, and hubs link to them', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.resetModules()
    const cleanup = await import('@/lib/seo-cleanup')
    const content = await import('@/content/city-gap-pages')
    const sc = await import('@/lib/service-city')
    expect(cleanup.cityGapPagesEnabled()).toBe(true)
    const sources = new Set(cleanup.cleanupRedirects().map((r) => r.source))
    for (const p of pages) {
      expect(cleanup.RETIRED_COMBOS[p.path], p.path).toBeUndefined()
      expect(sources.has(p.path), p.path).toBe(false)
      expect(content.getCityGapPage(p.path)?.path).toBe(p.path)
      expect(sc.hubServiceHref(p.serviceSlug, p.citySlug)).toBe(p.path)
    }
    // Every other retired combo is untouched.
    expect(Object.keys(cleanup.RETIRED_COMBOS)).toHaveLength(72 - pages.length)
  })
})
