import { createElement } from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TierSelector from '@/app/experts/[id]/TierSelector'
import type { Expert } from '@/types'

const expert = {
  id: 'expert-fixture', price_starter: 1000, price_pro: 1700, price_deep_dive: 2700,
  trial_enabled: false, service_paused: false,
} as Expert
const fetchMock = vi.fn()
let view: ReactTestRenderer | undefined

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(async () => {
  if (view) await act(() => view!.unmount())
  view = undefined
  vi.unstubAllGlobals()
})

describe('Stripe tier selector purchase eligibility (no network)', () => {
  it.each([
    { stripeConnected: false, stripeStatusUnavailable: false },
    { stripeConnected: false, stripeStatusUnavailable: true },
    { stripeConnected: true, stripeStatusUnavailable: true },
  ])('allows offer selection without checkout when status is $stripeConnected/$stripeStatusUnavailable', async status => {
    await act(() => { view = create(createElement(TierSelector, { expert, hasUsedTrial: false, isLoggedIn: true, ...status })) })
    const buttons = view!.root.findAllByType('button')
    expect(buttons).toHaveLength(3)
    for (const button of buttons) await act(() => button.props.onClick())
    expect(fetchMock).not.toHaveBeenCalled()
    expect(JSON.stringify(view!.toJSON())).not.toContain('COMPRAR')
  })

  it('only starts checkout for a ready account and presents a Spanish API error', async () => {
    fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: 'No hemos podido comprobar la cuenta de cobro en este momento.' }) })
    await act(() => { view = create(createElement(TierSelector, { expert, hasUsedTrial: false, isLoggedIn: true, stripeConnected: true, stripeStatusUnavailable: false })) })
    const buy = view!.root.findAllByType('button').find(button => button.props.className === 'btn btn-primary btn-full')!
    await act(async () => { await buy.props.onClick() })
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expertId: 'expert-fixture', tier: 'pro' }),
    })
    expect(JSON.stringify(view!.toJSON())).toContain('No hemos podido comprobar la cuenta de cobro')
    expect(buy.props.disabled).toBe(false)
  })
})
