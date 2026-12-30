/**
 * Review-count overrides (Haik-approved Dec 14, 2026: "Yes, update it", to stop
 * the LA emergency page saying 79 reviews). Google shows 5.0 stars / 83 reviews
 * (GBP live Maps read Dec 14, 2026 7:18 AM PT).
 *
 * The LA emergency service row's meta description is also reused as the Service
 * schema description on the 44 emergency service-city pages, which are outside
 * that approval. So the DB value stays as-is and only
 * /emergency-electrician-los-angeles-ca/ renders the updated count.
 * Only the number changes; all other wording is untouched.
 */
const LA_EMERGENCY_SLUG = 'emergency-electrician-los-angeles-ca'
const STALE = ['5.0 on Google (79 reviews)', '5.0 on Google (83 reviews)']
const CURRENT = '5.0 on Google (86 reviews)'

export function laEmergencyMetaDescription<T extends string | null | undefined>(
  slug: string,
  description: T,
): T | string {
  if (slug !== LA_EMERGENCY_SLUG || typeof description !== 'string') return description
  return STALE.reduce((text, stale) => text.replace(stale, CURRENT), description)
}
