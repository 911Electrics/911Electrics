import { describe, expect, it } from 'vitest'

import {
  getPreviewCity,
  getPreviewCityHub,
  previewCitiesEnabled,
  previewCityPaths,
  withPreviewCityNavs,
} from '@/content/preview-cities'
import { PACIFIC_PALISADES_HUB } from '@/content/preview-cities/pacific-palisades'
import { lexicalToPlainText } from '@/lib/schema-org'

const DB = [
  { id: 1, cityName: 'Pasadena', slug: 'electrician-pasadena-ca', pathOverride: null },
  { id: 2, cityName: 'Santa Monica', slug: 'electrician-santa-monica-ca', pathOverride: null },
]

describe('code-managed cities (Pacific Palisades, live since 2026-12-30)', () => {
  it('is on in production', () => {
    const prev = process.env.VERCEL_ENV
    process.env.VERCEL_ENV = 'production'
    try {
      expect(previewCitiesEnabled()).toBe(true)
      expect(getPreviewCity('electrician-pacific-palisades-ca')?.cityName).toBe('Pacific Palisades')
      expect(getPreviewCityHub('/electrician-pacific-palisades-ca/')).not.toBeNull()
      expect(previewCityPaths()).toEqual(['/electrician-pacific-palisades-ca/'])
    } finally {
      if (prev === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = prev
    }
  })

  it('inserts Pacific Palisades without reordering DB cities', () => {
    expect(withPreviewCityNavs(DB).map((c) => c.cityName)).toEqual([
      'Pacific Palisades',
      'Pasadena',
      'Santa Monica',
    ])
  })

  it('hub copy has no em dashes and no SCE program claims', () => {
    expect(JSON.stringify(PACIFIC_PALISADES_HUB)).not.toMatch(/\u2014/)
    const body = PACIFIC_PALISADES_HUB.blocks.map((b) => lexicalToPlainText(b.body)).join(' ')
    expect(body).not.toMatch(/Charge Ready/)
  })
})
