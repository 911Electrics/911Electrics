import { afterEach, describe, expect, it } from 'vitest'

import {
  getPreviewCity,
  getPreviewCityHub,
  previewCitiesEnabled,
  previewCityPaths,
  withPreviewCityNavs,
} from '@/content/preview-cities'
import { PACIFIC_PALISADES_HUB } from '@/content/preview-cities/pacific-palisades'
import { lexicalToPlainText } from '@/lib/schema-org'

const ORIGINAL = { VERCEL_ENV: process.env.VERCEL_ENV, PREVIEW_CITIES: process.env.PREVIEW_CITIES }
const setEnv = (vercelEnv?: string, previewCities?: string) => {
  if (vercelEnv === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = vercelEnv
  if (previewCities === undefined) delete process.env.PREVIEW_CITIES
  else process.env.PREVIEW_CITIES = previewCities
}

const DB = [
  { id: 1, cityName: 'Pasadena', slug: 'electrician-pasadena-ca', pathOverride: null },
  { id: 2, cityName: 'Santa Monica', slug: 'electrician-santa-monica-ca', pathOverride: null },
]

describe('preview-only cities', () => {
  afterEach(() => setEnv(ORIGINAL.VERCEL_ENV, ORIGINAL.PREVIEW_CITIES))

  it('exposes nothing on production, even with PREVIEW_CITIES set', () => {
    setEnv('production', '1')
    expect(previewCitiesEnabled()).toBe(false)
    expect(getPreviewCity('electrician-pacific-palisades-ca')).toBeNull()
    expect(getPreviewCityHub('/electrician-pacific-palisades-ca/')).toBeNull()
    expect(previewCityPaths()).toEqual([])
    expect(withPreviewCityNavs(DB)).toBe(DB)
  })

  it('adds Pacific Palisades on preview deployments without reordering DB cities', () => {
    setEnv('preview')
    expect(getPreviewCity('electrician-pacific-palisades-ca')?.cityName).toBe('Pacific Palisades')
    expect(previewCityPaths()).toEqual(['/electrician-pacific-palisades-ca/'])
    expect(withPreviewCityNavs(DB).map((c) => c.cityName)).toEqual([
      'Pacific Palisades',
      'Pasadena',
      'Santa Monica',
    ])
  })

  it('hub copy has no em dashes and no SCE program claims', () => {
    const text = JSON.stringify(PACIFIC_PALISADES_HUB)
    expect(text).not.toMatch(/\u2014/)
    const body = PACIFIC_PALISADES_HUB.blocks.map((b) => lexicalToPlainText(b.body)).join(' ')
    expect(body).not.toMatch(/Charge Ready/)
  })
})
