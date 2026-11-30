import { describe, expect, it } from 'vitest'

import {
  MIN_FILL_MS,
  TOO_FAST_REASON,
  leadNotificationPlan,
  resolveSpamFlag,
  scoreSpamContent,
  scoreSpamHeuristics,
} from '@/lib/lead-spam'

const NOW = 1_000_000_000_000
const noCounts = { tenMin: 0, hour: 0 }
const human = { honeypot: null, startedAt: NOW - 30_000, now: NOW, counts: noCounts }

/** Mirrors submit-lead: heuristics, then content only when too-fast is the sole signal. */
function plan(heuristic: string | null, content: Parameters<typeof scoreSpamContent>[0]) {
  const contentReason =
    heuristic === null || heuristic === TOO_FAST_REASON ? scoreSpamContent(content) : null
  const flag = resolveSpamFlag(heuristic, contentReason)
  return { flag, plan: leadNotificationPlan(flag), status: flag ? 'spam' : 'new' }
}

const holidayLead = {
  name: 'Darcy Maki',
  email: 'someone@gmail.com',
  phone: '(310) 555-0100',
  address: '90024',
  message: 'Holiday house lighting, and trees',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15',
}

describe('time trap with clock skew (A)', () => {
  it('does not flag a device clock 10s ahead of the server', () => {
    expect(scoreSpamHeuristics({ ...human, startedAt: NOW + 10_000 })).toBeNull()
  })
  it('still flags a clock more than 15s ahead', () => {
    expect(scoreSpamHeuristics({ ...human, startedAt: NOW + 16_000 })).toBe(TOO_FAST_REASON)
  })
  it('still flags missing / NaN / zero startedAt', () => {
    expect(scoreSpamHeuristics({ ...human, startedAt: NaN })).toBe(TOO_FAST_REASON)
    expect(scoreSpamHeuristics({ ...human, startedAt: Number(null) })).toBe(TOO_FAST_REASON)
    expect(scoreSpamHeuristics({ ...human, startedAt: 0 })).toBe(TOO_FAST_REASON)
  })
  it('still flags a real too-fast submission', () => {
    expect(scoreSpamHeuristics({ ...human, startedAt: NOW - (MIN_FILL_MS - 1) })).toBe(
      TOO_FAST_REASON,
    )
  })
})

describe('too-fast-only routing (B)', () => {
  it('#201-like: too fast + clean content -> spam status, owner POSSIBLE SPAM email only', () => {
    const r = plan(TOO_FAST_REASON, holidayLead)
    expect(r.status).toBe('spam')
    expect(r.plan).toEqual({
      ownerAlert: true,
      possibleSpam: true,
      customerAutoReply: false,
      ownerSms: false,
    })
  })
  it('bot: too fast + sales pitch -> silent', () => {
    const r = plan(TOO_FAST_REASON, {
      ...holidayLead,
      name: 'Estimator',
      address: '180 El Camino Real, Menlo Park, CA 94304',
      message: 'We specialize in electrical takeoff and cost estimating services.',
    })
    expect(r.status).toBe('spam')
    expect(r.plan.ownerAlert).toBe(false)
    expect(r.plan.ownerSms).toBe(false)
    expect(r.plan.customerAutoReply).toBe(false)
  })
  it('honeypot stays silent even with clean content', () => {
    const h = scoreSpamHeuristics({ ...human, honeypot: 'x' })
    const r = plan(h, holidayLead)
    expect(r.status).toBe('spam')
    expect(r.plan.ownerAlert).toBe(false)
  })
  it('IP burst stays silent', () => {
    const h = scoreSpamHeuristics({ ...human, counts: { tenMin: 9, hour: 9 } })
    expect(plan(h, holidayLead).plan.ownerAlert).toBe(false)
  })
  it('a normal clean lead is unchanged (new, full notifications)', () => {
    const r = plan(null, holidayLead)
    expect(r.status).toBe('new')
    expect(r.plan.ownerSms).toBe(true)
  })
})
