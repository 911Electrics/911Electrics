import { ArrowRight, MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { CityNav, ServiceNav, SiteSettings } from '@/db/types'
import type { CityDetail } from '@/lib/cities'
import type { ServiceDetail } from '@/lib/services'
import type { CityGapPage } from '@/content/city-gap-pages'

import { CTABanner } from '@/components/sections/CTABanner'
import { ContactSection } from '@/components/sections/ContactSection'
import { FAQAccordion } from '@/components/sections/FAQAccordion'
import { FeatureBlocks } from '@/components/sections/FeatureBlocks'
import { PhotoGrid } from '@/components/sections/PhotoGrid'
import { Hero } from '@/components/sections/Hero'
import { TrustStrip } from '@/components/sections/TrustStrip'
import RichText from '@/components/RichText'
import { JsonLd } from '@/components/seo/JsonLd'
import { cityRegionLabel, nearbyCities } from '@/lib/city-regions'
import { markdownToLexical } from '@/lib/markdown-to-lexical'
import { breadcrumbSchema, electricianSchema, faqSchema, jsonLdGraph } from '@/lib/schema-org'
import { hubServiceHref, isEligibleCity, isRetiredCombo, serviceCityPath } from '@/lib/service-city'
import { getServerSideURL } from '@/utilities/getURL'

const MAX_NEARBY = 9

/** Strip markdown link/emphasis syntax for FAQ schema answers. */
function mdToPlain(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Hand-written service x city page for the 13 San Gabriel Valley cities whose
 * template combos were retired as thin copies (see content/city-gap-pages). Same
 * section order as ServiceCityPage, with the generic copy replaced by the page's
 * own city-specific content and links to the city's other service pages.
 */
export function CityGapServicePage({
  page,
  service,
  city,
  services,
  cities,
  siteSettings,
}: {
  page: CityGapPage
  service: ServiceDetail
  city: CityDetail
  services: ServiceNav[]
  cities: CityNav[]
  siteSettings: SiteSettings
}) {
  const path = serviceCityPath(service.slug, city.slug)
  const heading = `${service.navLabel} in ${city.cityName}, CA`
  const svcLower = service.navLabel.toLowerCase().replace(/\bev\b/g, 'EV')
  const base = getServerSideURL()

  const json = jsonLdGraph(
    electricianSchema(siteSettings, { areaServed: [city.cityName], pagePath: path }),
    {
      '@type': 'Service',
      name: heading,
      description: page.metaDescription,
      serviceType: service.navLabel,
      url: `${base}${path}`,
      provider: { '@id': `${base}/#business` },
      areaServed: { '@type': 'City', name: city.cityName },
    },
    faqSchema(page.faqs.map((f) => ({ question: f.question, answerText: mdToPlain(f.answer) }))),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services/' },
      { name: service.navLabel, path: `/${service.slug}/` },
      { name: city.cityName, path },
    ]),
  )

  const sisters = services
    .filter((s) => s.slug !== service.slug)
    .map((s) => ({ label: `${s.navLabel} in ${city.cityName}`, href: hubServiceHref(s.slug, city.slug) }))

  const nearby = nearbyCities(
    city.slug,
    cities.filter((c) => isEligibleCity(c) && !isRetiredCombo(service.slug, c.slug)),
    MAX_NEARBY,
  )
  const areaLabel = cityRegionLabel(city.slug, city.region)

  return (
    <>
      <JsonLd json={json} />
      <Hero
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services/' },
          { name: service.navLabel, path: `/${service.slug}/` },
          { name: city.cityName, path },
        ]}
        defaultService={service.navLabel}
        heading={heading}
        image={service.heroImage}
        licenseNumber={siteSettings.licenseNumber}
        phone={siteSettings.phone}
        rating={service.showRatingBadge ? siteSettings.aggregateRating : null}
        subheading={page.subheading}
      />
      <TrustStrip licenseNumber={siteSettings.licenseNumber} phone={siteSettings.phone} />

      <section className="py-16">
        <div className="container max-w-4xl text-lg leading-relaxed text-navy-900">
          <RichText className="max-w-none" data={markdownToLexical(page.intro)} enableGutter={false} />
        </div>
      </section>

      {page.sections.map((s, i) => (
        <section className={i % 2 === 0 ? 'bg-card py-14' : 'py-14'} key={s.heading}>
          <div className="container max-w-4xl">
            <h2 className="text-2xl font-bold text-navy-950 md:text-3xl">{s.heading}</h2>
            <RichText className="mt-5 max-w-none" data={markdownToLexical(s.body)} enableGutter={false} />
          </div>
        </section>
      ))}

      <FeatureBlocks
        heading={`Why Choose Us for ${service.navLabel} in ${city.cityName}`}
        items={service.features}
        tone="card"
      />

      {page.photos?.length ? (
        <PhotoGrid heading="Recent work by our crew" photos={page.photos} />
      ) : null}

      {page.review && (
        <section className="py-16">
          <div className="container max-w-3xl">
            <h2 className="text-2xl font-bold text-navy-950 md:text-3xl">
              {page.reviewHeading || 'What a customer said'}
            </h2>
            <figure className="mt-6 rounded-xl border border-border bg-white p-6 shadow-sm">
              <div aria-label="5 out of 5 stars" className="flex gap-0.5" role="img">
                {[0, 1, 2, 3, 4].map((n) => (
                  <Star aria-hidden className="size-4 fill-yellow-400 text-yellow-400" key={n} />
                ))}
              </div>
              <blockquote className="mt-3 text-navy-900">&ldquo;{page.review.quote}&rdquo;</blockquote>
              <figcaption className="mt-3 text-sm font-semibold text-navy-950">
                {page.review.name}, {page.review.source} review
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      <FAQAccordion
        faqs={page.faqs.map((f) => ({ question: f.question, answer: markdownToLexical(f.answer) }))}
        heading={`${service.navLabel} in ${city.cityName}: FAQs`}
      />

      <section className="bg-card py-16">
        <div className="container max-w-4xl">
          <h2 className="text-2xl font-bold text-navy-950 md:text-3xl">
            More Electrical Services in {city.cityName}
          </h2>
          <p className="mt-4 text-navy-800">
            See our{' '}
            <Link className="font-semibold text-brand-700 underline-offset-4 hover:underline" href={`/${city.slug}/`}>
              electrician in {city.cityName}
            </Link>{' '}
            page, or the full{' '}
            <Link className="font-semibold text-brand-700 underline-offset-4 hover:underline" href={`/${service.slug}/`}>
              {service.navLabel}
            </Link>{' '}
            service page.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {sisters.map((s) => (
              <li key={s.href}>
                <Link
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 shadow-sm transition hover:text-brand-700"
                  href={s.href}
                >
                  <ArrowRight aria-hidden className="size-3.5 text-brand-600" />
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>

          {!!nearby.length && (
            <>
              <h2 className="mt-12 text-2xl font-bold text-navy-950 md:text-3xl">
                {service.navLabel} across {areaLabel}
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {nearby.map((c) => (
                  <li key={c.id}>
                    <Link
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 shadow-sm transition hover:text-brand-700"
                      href={serviceCityPath(service.slug, c.slug)}
                    >
                      <MapPin aria-hidden className="size-3.5 text-brand-600" />
                      {service.navLabel} in {c.cityName}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            href="/service-areas/"
          >
            View all service areas <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>

      <CTABanner heading={`Ready to schedule your ${svcLower} in ${city.cityName}?`} phone={siteSettings.phone} />
      <ContactSection siteSettings={siteSettings} />
    </>
  )
}
