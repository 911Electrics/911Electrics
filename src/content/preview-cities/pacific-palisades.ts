import type { PreviewOverride } from '@/content/preview-overrides'
import type { RichTextData } from '@/db/types'
import { markdownToLexical } from '@/lib/markdown-to-lexical'

/**
 * Pacific Palisades city set (hub + 6 service-city pages), drafted 2026-12-30.
 * PREVIEW ONLY: Haik approved building it (Chief, Dec 30 7:21 AM PT) but NOT going live.
 * Everything here is served only when previewCitiesEnabled() is true (Vercel preview
 * deployments), so production keeps returning 404 for these URLs. No DB rows exist.
 *
 * Agency facts checked Dec 30, 2026 against LADBS (Express Permit bulletin, inspections,
 * Palisades fee waiver guide), LADWP (temporary power guide, Palisades undergrounding
 * booklet, Palisades support center, HOME LA, EV charger rebate) and recovery.lacity.gov.
 * Reviews and photos are Haik's real ones already used on the site; no review names a city.
 */

const md = (s: string): RichTextData => markdownToLexical(s.trim())

export const PACIFIC_PALISADES_SLUG = 'electrician-pacific-palisades-ca'
export const PACIFIC_PALISADES_PATH = '/electrician-pacific-palisades-ca/'
const POST = '/pacific-palisades-fire-electrical-rebuilds-ladwp/'

export const PACIFIC_PALISADES_META = {
  title: 'Electrician in Pacific Palisades, CA | 911 Electric',
  description:
    'Licensed electrician in Pacific Palisades for fire rebuilds, temporary power, LADWP service panels, EV chargers and repairs. CSLB #1027421. Call 747-255-8595.',
}

export const PACIFIC_PALISADES_NEIGHBORHOODS = [
  'Palisades Village',
  'Alphabet Streets',
  'Marquez Knolls',
  'Castellammare',
  'Pacific Palisades Highlands',
  'Rustic Canyon',
]

/** Local notes shown on the 6 service-city pages ("{Service} Throughout Pacific Palisades"). */
export const PACIFIC_PALISADES_LOCAL_NOTES = md(`
Pacific Palisades is part of the City of Los Angeles, so electrical permits come from **LADBS** and power comes from **LADWP**, not SCE. Many owners here are rebuilding after the January 2025 Palisades Fire. We handle temporary power, new service panels with the underground conduit LADWP asks for, whole-home wiring, and repairs on homes that are still standing. We pull the LADBS permit, meet the inspector and coordinate the LADWP steps.

Planning a rebuild? Read our [Pacific Palisades fire rebuild electrical and LADWP guide](${POST}) or see our [Pacific Palisades electrician](${PACIFIC_PALISADES_PATH}) page.
`)

/** City FAQs appended to the 6 service-city pages (same role as Santa Monica's 3). */
export const PACIFIC_PALISADES_CITY_FAQS = [
  {
    question: 'Is Pacific Palisades on LADWP or SCE?',
    answer: md(
      'Pacific Palisades is in the City of Los Angeles. LADWP provides the power and LADBS issues electrical permits, so SCE programs do not apply here.',
    ),
  },
  {
    question: 'Do you pull LADBS permits for electrical work in Pacific Palisades?',
    answer: md(
      'Yes. We pull the LADBS electrical permit under our C-10 license (CSLB #1027421), schedule the inspections and meet the inspector.',
    ),
  },
  {
    question: 'Do you offer 24/7 emergency electrical service in Pacific Palisades?',
    answer: md(
      'Yes. A licensed electrician answers 747-255-8595 day and night for outages, sparking outlets, a hot or buzzing panel and other electrical hazards.',
    ),
  },
]

/** Hub page (compact layout, same as the other rewritten city hubs). */
export const PACIFIC_PALISADES_HUB: PreviewOverride = {
  layout: 'compact',
  metaTitle: PACIFIC_PALISADES_META.title,
  metaDescription: PACIFIC_PALISADES_META.description,
  heroHeading: 'Electrician in Pacific Palisades, CA for Repairs, Panel Upgrades & EV Chargers',
  heroSubheading:
    'Licensed electricians for Pacific Palisades fire rebuilds and existing homes: temporary power, new service panels, whole-home wiring, EV chargers and 24/7 repairs. We handle the LADBS permit and the LADWP steps for you.',
  trustPromise: null,
  photos: [
    {
      url: '/job-photos/sub-panel-install.webp',
      caption: 'Meter, main panel and subpanel installation by our crew.',
      width: 1200,
      height: 1600,
    },
    {
      url: '/job-photos/siemens-labeled-breakers.webp',
      caption: 'A new Siemens panel installed by our crew, with every breaker labeled.',
      width: 1200,
      height: 1600,
    },
    {
      url: '/job-photos/la-north-hills-ev-charger.webp',
      caption: 'A Level 2 EV charger, wired and mounted by our crew.',
      width: 1600,
      height: 1200,
    },
    {
      url: '/job-photos/damaged-wires.webp',
      caption: 'Damaged service wiring before our repair.',
      width: 1200,
      height: 1600,
    },
  ],
  reviews: [
    {
      quote:
        'I recently bought a house and during the inspection I was told that I would need to upgrade my panel. I called several companies off yelp to get an idea of what it would cost me. The best deal I got was with 911 Electric. I can just say so many good stuff about this company. The guys came out the first day and explained to me that before anything to be done I would need to contact my utility company. They explained to me step by step of what I would need to do. They gave me a time frame of how long it would take and I can say they were right on point. They pulled the permits for me and on the day of inspection made sure everything went smooth. I recommend 911 Electric to any person that needs any electrical work, they also told me to install security system, which I told them I would call in the next couple of months! Thank you guys for the great service!!!',
      name: 'Edward S.',
      source: 'Yelp',
    },
    {
      quote:
        'I own a house and needed to upgrade the electrical power for the entire property. I called 911 Construction & Electric Inc., and they did an absolutely amazing job. Their team was professional, knowledgeable, and handled the project with precision from start to finish. The upgrade was done quickly, safely. I highly recommend 911 Construction & Electric Inc. to anyone who needs reliable electrical work done.',
      name: 'zinanshan',
      source: 'Google',
    },
    {
      quote:
        'I called 911 Construction & Electric to get Tesla wall connector installed at my house. Their pricing was great and they took care of all the permit applications for me. Everything got started within two weeks. 2 days after job was finished the inspection was passed.',
      name: 'Lev R.',
      source: 'Google',
    },
    {
      quote:
        'I had an electrical service that was in middle of night and they came out and did n emergency service call. Fixed the issue and next day came and resolved the problem overall.',
      name: 'Margo K.',
      source: 'Google',
    },
  ],
  blocks: [
    {
      heading: 'LADBS and LADWP, not SCE',
      body: md(`
Pacific Palisades is part of the City of Los Angeles. Your electrical permit comes from **LADBS** (Los Angeles Department of Building and Safety), and your power comes from **LADWP** (Los Angeles Department of Water and Power), not SCE. That decides who inspects the work, who sets the meter and which rebates apply.

We pull the LADBS permit under our C-10 license (CSLB #1027421), schedule the inspections and meet the inspector, so you don't have to.
`),
    },
    {
      heading: 'Fire rebuilds: a new electrical system from the ground up',
      body: md(`
A home lost in the January 2025 Palisades Fire needs a completely new electrical system, from the meter and main panel to every branch circuit. We work with your builder or architect from the plan stage:

- temporary power for construction
- the service panel, meter location and underground conduit LADWP asks for
- rough-in wiring before the walls close, then panels and devices
- dedicated circuits for heat pumps, induction cooking, laundry and EV charging

Our full guide walks through the agency steps: [Pacific Palisades fire rebuilds: electrical and LADWP steps](${POST}). Building new? See [new construction electrical in Pacific Palisades](/new-construction-electrical-pacific-palisades-ca/).
`),
    },
    {
      heading: 'Temporary power for construction',
      body: md(`
LADWP requires an LADBS permit before you apply for temporary power. LADBS lists a temporary power pole under 600 volts and up to 400 amps as Express Permit work, so it does not need plan check.

LADWP also sets the type of service. If the lot was served overhead before, the temporary service must be overhead. If it was served underground, the temporary service must be underground. Once an overhead pole is up, LADBS inspects it before the power is released. We set the pole, pull the permit and book the inspection.
`),
    },
    {
      heading: 'Service panels and LADWP undergrounding',
      body: md(`
LADWP plans to move Pacific Palisades lines and services underground in phases, where feasible. So it is not wasted later, LADWP's 2026 rebuild requirements call for:

- a dual-feed combination service panel that accepts an overhead or an underground feed
- one 3-inch PVC conduit from the panel to the front property line
- LADWP approval before any of that conduit is covered

We size the panel with a load calculation, set the conduit where your LADWP meter spot sheet shows, and keep it open until LADWP signs off. More on [electrical panel upgrades in Pacific Palisades](/electrical-panel-upgrades-pacific-palisades-ca/).
`),
    },
    {
      heading: 'Homes that are still standing',
      body: md(`
Standing homes can still have damaged service wiring, a damaged meter or panel, or circuits that need testing before they carry full load again. We test, repair what is damaged under a permit, and rewire where the wiring is not worth saving. See [electrical repairs in Pacific Palisades](/electrical-repairs-pacific-palisades-ca/).

If you smell burning or see sparks, turn off the breaker if it is safe to do so and call our [24/7 emergency electricians in Pacific Palisades](/emergency-electrician-pacific-palisades-ca/) at 747-255-8595.
`),
    },
    {
      heading: 'EV chargers and lighting',
      body: md(`
We install Level 2 chargers in garages and driveways, including Tesla Wall Connectors. We are a Tesla Energy Certified Installer, and our electricians are EVITP certified. Rebates here are LADWP's, not SCE's. On a rebuild, it is cheaper to run the charger circuit before the walls close. See [EV charger installation in Pacific Palisades](/ev-charger-installation-pacific-palisades-ca/).

For new and existing homes we also install recessed, exterior and landscape lighting. See [lighting installation and upgrades in Pacific Palisades](/lighting-installation-upgrades-pacific-palisades-ca/).
`),
    },
    {
      heading: 'Westside neighbors',
      body: md(`
Based in Pasadena, we also serve nearby [Santa Monica](/electrician-santa-monica-ca/) and [Beverly Hills](/electrician-beverly-hills-ca/). Those are separate cities with their own building departments, so the permit steps there differ from the LADBS process in Pacific Palisades.
`),
    },
  ],
  lateHeading: 'Permits, LADWP steps and rebuild programs in Pacific Palisades',
  lateBlocks: [
    {
      heading: 'LADBS permits and inspections',
      body: md(`
For an existing home, most electrical jobs fit the LADBS Express Permit: electrical work under 600 volts and up to 400 amps, and repair of damaged wiring. A new home goes through plan check with the rest of the building plans. Either way, LADBS must inspect before any work is covered or concealed, and again at final.

For in-person help, the Palisades Inspections and Permitting Support Center is at 16925 Marquez Avenue. LADWP staff there help with meter spots and panel upgrades.
`),
    },
    {
      heading: 'LADWP steps for permanent power',
      body: md(`
1. LADBS-approved building plans in hand
2. Once framing is about 90% complete, and before the main panel is installed, request a meter spot at LADWP.com/AMS
3. Pre-construction meeting with your LADWP Electric Service Representative about the underground conduit
4. Install the riser and conduit at the meter spot location and leave them exposed until LADWP approves them
5. Final inspections and power releases from LADBS and LADWP, then LADWP makes the connection

LADWP says timing depends on its workload. Larger or three-phase services need an LADWP engineering design.
`),
    },
    {
      heading: 'Fee waivers and LADWP programs',
      body: md(`
- **City permit fee waivers.** LADBS waives many permit and plan check fees for eligible wildfire rebuild or repair projects, up to 110 percent of the area of the original structure. Confirm your eligibility with LADBS.
- **LADWP HOME LA.** An LADWP pilot incentive for eligible owners rebuilding all-electric after the January 2025 Palisades Fire and other fires that month. LADWP must approve the project first.
- **LADWP EV charger rebate.** For LADWP residential customers who install a qualifying home charger.

Program terms change, so we check the current rules with you before you buy equipment. SCE programs do not apply in Pacific Palisades.
`),
    },
  ],
  faqs: [
    {
      question: 'Is Pacific Palisades on LADWP or SCE?',
      answer: md(
        'Pacific Palisades is in the City of Los Angeles, so LADWP provides the power and LADBS issues electrical permits. SCE programs do not apply here.',
      ),
    },
    {
      question: 'Do I need a permit before LADWP turns on temporary power?',
      answer: md(
        'Yes. LADWP requires an LADBS permit before you apply for temporary power. We pull it under our C-10 license and book the LADBS inspection of the pole.',
      ),
    },
    {
      question: 'What service panel does LADWP want on a Palisades rebuild?',
      answer: md(
        "LADWP's 2026 rebuild requirements call for a dual-feed combination panel that accepts overhead or underground service, plus a 3-inch PVC conduit to the front property line. Ask your LADWP Electric Service Representative what applies to your lot.",
      ),
    },
    {
      question: 'When do I request an LADWP meter spot?',
      answer: md(
        'Once framing is about 90% complete and before the main panel is installed. The request goes in at LADWP.com/AMS, and we set the panel and conduit where the meter spot sheet shows.',
      ),
    },
    {
      question: 'Are permit fees waived for Palisades fire rebuilds?',
      answer: md(
        "Many City permit fees are waived for eligible rebuild projects up to 110 percent of the original area. LADBS decides eligibility, and LADWP's temporary power charges are separate.",
      ),
    },
    {
      question: 'Are you licensed and available after hours?',
      answer: md(
        'Yes. We hold a C-10 electrical license (CSLB #1027421), and a licensed electrician answers 747-255-8595 24/7.',
      ),
    },
  ],
}
