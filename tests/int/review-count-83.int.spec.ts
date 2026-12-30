import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

// The page components import the lead form, which loads the DB client at import
// time. CI has no DATABASE_URL, so stub the client (no queries are made here).
vi.mock('@/db/client', () => ({ db: {}, sql: {} }))

import { getPreviewOverride } from '@/content/preview-overrides'
import { laEmergencyMetaDescription } from '@/lib/review-count-overrides'
import type { ServiceDetail } from '@/lib/services'
import type { SiteSettings } from '@/db/types'
import { ServicePage } from '@/templates/ServicePage'

const STALE =
  'Licensed 24/7 emergency electrician in Los Angeles. Call 747-255-8595 day or night, weekends and holidays. CSLB #1027421. 5.0 on Google (79 reviews).'
const STORED = STALE.replace('(79 reviews)', '(83 reviews)')
const CURRENT = STALE.replace('(79 reviews)', '(86 reviews)')

const siteSettings = {
  businessName: '911 Construction & Electric Inc.',
  phone: '747-255-8595',
  email: 'info@911electrics.com',
  licenseNumber: '1027421',
  address: { street: '1308 East Colorado Blvd Ste 141', city: 'Pasadena', state: 'CA', zip: '91106' },
  geo: null,
  socials: [],
  logo: null,
  defaultOGImage: null,
  aggregateRating: { value: 5, count: 0 },
} as unknown as SiteSettings

function service(slug: string, description: string): ServiceDetail {
  return {
    id: 6,
    title: 'Professional Emergency Electrical Services (24/7) in Los Angeles, CA',
    navLabel: 'Emergency Electrical Services (24/7)',
    slug,
    heroSubheading: null,
    heroImage: null,
    showRatingBadge: true,
    shortDescription: null,
    intro: null,
    features: [],
    benefits: [],
    faqs: [],
    meta: { title: null, description, image: null },
  } as unknown as ServiceDetail
}

function schemaDescriptions(markup: string): string[] {
  const out: string[] = []
  for (const m of markup.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    const json = JSON.parse(m[1].replace(/&quot;/g, '"'))
    for (const node of json['@graph'] ?? [json]) {
      if (node['@type'] === 'Service') out.push(node.description)
    }
  }
  return out
}

describe('review count 83: LA emergency Service schema', () => {
  it('LA emergency page is served by the live compact (PreviewCompactPage) branch', () => {
    expect(getPreviewOverride('/emergency-electrician-los-angeles-ca/')).not.toBeNull()
  })

  it('compact-branch schema for emergency-electrician-los-angeles-ca says 86, not 79 or 83', () => {
    const html = renderToStaticMarkup(
      React.createElement(ServicePage, {
        service: service('emergency-electrician-los-angeles-ca', STALE),
        siteSettings,
      }),
    )
    const descs = schemaDescriptions(html)
    expect(descs.length).toBeGreaterThan(0)
    for (const d of descs) expect(d).toBe(CURRENT)
    expect(html).not.toContain('(79 reviews)')
    expect(html).not.toContain('(83 reviews)')
    expect(html).toContain('5.0 on Google (86 reviews)')
  })

  it('other service slugs keep their schema description unchanged', () => {
    for (const slug of [
      'backup-power-los-angeles-ca',
      'house-rewiring-los-angeles-ca',
      'ev-charger-installation-los-angeles-ca',
    ]) {
      const desc = `Some description for ${slug}. 5.0 on Google (79 reviews).`
      const html = renderToStaticMarkup(
        React.createElement(ServicePage, { service: service(slug, desc), siteSettings }),
      )
      for (const d of schemaDescriptions(html)) expect(d).toBe(desc)
    }
  })

  it('helper only changes the LA emergency slug and only the number', () => {
    expect(laEmergencyMetaDescription('emergency-electrician-los-angeles-ca', STALE)).toBe(CURRENT)
    expect(laEmergencyMetaDescription('emergency-electrician-los-angeles-ca', STORED)).toBe(CURRENT)
    for (const slug of [
      'emergency-electrician-west-hills-ca',
      'emergency-electrician-studio-city-ca',
      'emergency-electrician-beverly-hills-ca',
      'emergency-electrician-pasadena-ca',
    ]) {
      expect(laEmergencyMetaDescription(slug, STALE)).toBe(STALE)
    }
    expect(laEmergencyMetaDescription('emergency-electrician-los-angeles-ca', null)).toBeNull()
  })
})
