import type { Metadata } from 'next'

import { notFound, permanentRedirect, redirect } from 'next/navigation'
import React, { cache } from 'react'

import type { SiteSettings } from '@/db/types'
import { getCityBySlug, type CityDetail } from '@/lib/cities'
import { getPostBySlug, getPostsForCity, type PostDetail } from '@/lib/posts'
import {
  getCitiesNav,
  getFeaturedTestimonials,
  getServicesNav,
  getSiteSettings,
  getCityPageTemplate,
} from '@/lib/queries'
import { applyServiceDraft } from '@/content/service-drafts'
import { getCityGapPage } from '@/content/city-gap-pages'
import { laEmergencyMetaDescription } from '@/lib/review-count-overrides'
import { retiredComboTarget, serviceCityPath } from '@/lib/service-city'
import { getServiceCity } from '@/lib/service-city.server'
import { getServiceBySlug, type ServiceDetail } from '@/lib/services'
import { BlogPostPage } from '@/templates/BlogPostPage'
import { CityPanelMergePage } from '@/templates/CityPanelMergePage'
import { getCityPanelMerge } from '@/content/city-panel-merge'
import { CityPage } from '@/templates/CityPage'
import { CityGapServicePage } from '@/templates/CityGapServicePage'
import { ServiceCityPage } from '@/templates/ServiceCityPage'
import { ServicePage } from '@/templates/ServicePage'
import { buildMeta } from '@/utilities/buildMeta'

/**
 * Root-slug resolver. Services, cities and blog posts all live at /{slug}/
 * (mirroring the WordPress URL structure), so one dynamic route resolves the
 * slug against all three — now entirely from the Postgres layer.
 */

type Resolved =
  | { type: 'service'; doc: ServiceDetail }
  | { type: 'city'; doc: CityDetail }
  | { type: 'post'; doc: PostDetail }
  | { type: 'service-city'; service: ServiceDetail; city: CityDetail }
  | { type: 'redirect'; to: string; permanent?: boolean }

/** On-demand ISR: pages render on first request and cache (no build-time SSG). */
export const revalidate = 86400
export const dynamicParams = true

export async function generateStaticParams() {
  return [] as { slug: string }[]
}

const querySlug = cache(async (slug: string): Promise<Resolved | null> => {
  const [publishedService, city, post] = await Promise.all([
    getServiceBySlug(slug),
    getCityBySlug(slug),
    getPostBySlug(slug),
  ])
  // Code-managed service copy in the same template slots (src/content/service-drafts).
  const service = await applyServiceDraft(slug, publishedService)

  if (service) return { type: 'service', doc: service }
  if (city) {
    if (city.pathOverride) return { type: 'redirect', to: city.pathOverride }
    return { type: 'city', doc: city }
  }
  if (post) return { type: 'post', doc: post }

  // Retired combos (SEO cleanup) are 301'd by redirects.ts; this is a safety net in
  // case a request reaches the page anyway.
  const retired = retiredComboTarget(slug)
  if (retired) return { type: 'redirect', to: retired, permanent: true }

  // Programmatic service × city landing pages (e.g. /ev-charger-installation-burbank-ca/).
  const combo = await getServiceCity(slug)
  if (combo) return { type: 'service-city', service: combo.service, city: combo.city }

  return null
})

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function RootSlugPage({ params: paramsPromise }: Args) {
  const { slug = '' } = await paramsPromise
  const resolved = await querySlug(decodeURIComponent(slug))

  if (!resolved) notFound()
  if (resolved.type === 'redirect') {
    if (resolved.permanent) permanentRedirect(resolved.to)
    redirect(resolved.to)
  }

  const siteSettings = await getSiteSettings()

  if (resolved.type === 'service') {
    return <ServicePage service={resolved.doc} siteSettings={siteSettings} />
  }
  if (resolved.type === 'city') {
    return <CityPageWrapper city={resolved.doc} siteSettings={siteSettings} />
  }
  if (resolved.type === 'service-city') {
    // Hand-written city gap pages (content/city-gap-pages) replace the generic combo copy.
    const gapPage = getCityGapPage(serviceCityPath(resolved.service.slug, resolved.city.slug))
    if (gapPage) {
      const [gapCities, gapServices] = await Promise.all([getCitiesNav(), getServicesNav()])
      return (
        <CityGapServicePage
          cities={gapCities}
          city={resolved.city}
          page={gapPage}
          service={resolved.service}
          services={gapServices}
          siteSettings={siteSettings}
        />
      )
    }
    const cities = await getCitiesNav()
    return (
      <ServiceCityPage
        cities={cities}
        city={resolved.city}
        service={resolved.service}
        siteSettings={siteSettings}
      />
    )
  }
  // Merged city panel-upgrade pages (4 kept posts; see content/city-panel-merge).
  if (getCityPanelMerge(`/${resolved.doc.slug}/`)) {
    return <CityPanelMergePage post={resolved.doc} siteSettings={siteSettings} />
  }
  return <BlogPostPage post={resolved.doc} siteSettings={siteSettings} />
}

async function CityPageWrapper({
  city,
  siteSettings,
}: {
  city: CityDetail
  siteSettings: SiteSettings
}) {
  const [template, services, testimonials, posts] = await Promise.all([
    getCityPageTemplate(),
    getServicesNav(),
    getFeaturedTestimonials(),
    getPostsForCity(city.cityName),
  ])

  return (
    <CityPage
      city={city}
      posts={posts}
      services={services}
      siteSettings={siteSettings}
      template={template}
      testimonials={testimonials}
    />
  )
}


/** Haik-approved Google title/description for three emergency city pages only
 * (2026-11-24). Other combo pages keep the generated city-first template.
 * The LA emergency service page stores its meta on the services row, not here.
 * Titles stay at 60 characters or fewer; descriptions stay at 160 or fewer.
 * These do not include the 1-hour on-site promise, which is LA-title-only. */
const EMERGENCY_CITY_META_OVERRIDES: Record<string, { title: string; description: string }> = {
  '/emergency-electrician-west-hills-ca/': {
    title: '24/7 Emergency Electrician West Hills | 747-255-8595',
    description:
      'Licensed 24/7 emergency electrician in West Hills. Call 747-255-8595 day or night, weekends and holidays. CSLB #1027421. 5.0 on Google (86 reviews).',
  },
  '/emergency-electrician-studio-city-ca/': {
    title: '24/7 Emergency Electrician Studio City | 747-255-8595',
    description:
      'Licensed 24/7 emergency electrician in Studio City. Call 747-255-8595 day or night, weekends and holidays. CSLB #1027421. 5.0 on Google (86 reviews).',
  },
  '/emergency-electrician-beverly-hills-ca/': {
    title: '24/7 Emergency Electrician Beverly Hills | 747-255-8595',
    description:
      'Licensed 24/7 emergency electrician in Beverly Hills. Call 747-255-8595 day or night, weekends and holidays. CSLB #1027421. 5.0 on Google (86 reviews).',
  },
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const resolved = await querySlug(decodeURIComponent(slug))
  if (!resolved || resolved.type === 'redirect') return {}

  if (resolved.type === 'service') {
    const s = resolved.doc
    return buildMeta({
      ...s.meta,
      description: laEmergencyMetaDescription(s.slug, s.meta.description),
      path: `/${s.slug}/`,
      fallbackTitle: s.title,
    })
  }
  if (resolved.type === 'city') {
    const c = resolved.doc
    return buildMeta({
      ...c.meta,
      path: c.pathOverride || `/${c.slug}/`,
      fallbackTitle: `Electrician in ${c.cityName}, CA`,
    })
  }
  if (resolved.type === 'service-city') {
    const gapPage = getCityGapPage(serviceCityPath(resolved.service.slug, resolved.city.slug))
    if (gapPage) {
      return buildMeta({
        title: gapPage.metaTitle,
        description: gapPage.metaDescription,
        image: resolved.service.meta.image,
        path: gapPage.path,
        fallbackTitle: gapPage.metaTitle,
      })
    }
  }
  if (resolved.type === 'service-city') {
    const { service, city } = resolved
    // City-first description. Reusing the parent LA service description made every
    // combo snippet open with "…in Los Angeles" for the exact city query it targets;
    // lead with the city instead so the SERP snippet matches intent.
    const svc = service.navLabel.toLowerCase().replace(/\bev\b/g, 'EV')
    const path = serviceCityPath(service.slug, city.slug)
    const override = EMERGENCY_CITY_META_OVERRIDES[path]
    return buildMeta({
      title: override?.title ?? `${service.navLabel} in ${city.cityName}, CA`,
      description:
        override?.description ??
        `${service.navLabel} in ${city.cityName}, CA by 911 Construction & Electric${city.plainPunctuation ? ',' : ' —'} licensed, bonded & insured for ${svc}, with free estimates and 24/7 emergency service.`,
      image: service.meta.image,
      path,
      fallbackTitle: `${service.navLabel} in ${city.cityName}, CA`,
    })
  }
  const p = resolved.doc
  return buildMeta({ ...p.meta, path: `/${p.slug}/`, fallbackTitle: p.title })
}
