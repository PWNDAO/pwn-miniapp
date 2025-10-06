import type { Strategy as StrategyType } from '~/types'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import Strategy from '~/components/Strategy.vue'

const mockRouter = {
  push: vi.fn(),
}

vi.mock('vue-router', () => ({
  useRouter: () => mockRouter,
}))

describe('strategy Component', () => {
  const mockStrategy: StrategyType = {
    id: '1',
    name: 'Test Strategy',
    terms: {
      creditAssets: [{
        symbol: 'TOKEN1',
        icon: 'icon1.png',
        address: '0x1',
        chainId: 1,
      }],
      collateralAssets: [{
        symbol: 'COLL1',
        icon: 'coll1.png',
        address: '0x2',
        chainId: 1,
      }],
      ltv: { '0x2/1-0x1/1': 80 },
      apr: { '0x2/1-0x1/1': 5 },
      durationDays: 30,
    },
  } as unknown as StrategyType

  it('renders strategy name correctly', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })
    expect(wrapper.text()).toContain('Test Strategy')
  })

  it('displays correct button text for supply type', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })
    expect(wrapper.text()).toContain('Supply TOKEN1 at 5% APR')
  })

  it('displays correct button text for borrow type', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'borrow',
      },
    })
    expect(wrapper.text()).toContain('Borrow TOKEN1 at 5% APR')
  })

  it('displays correct LTV value', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })
    expect(wrapper.text()).toContain('80%')
  })

  it('displays correct duration days', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })
    expect(wrapper.text()).toContain('30 days')
  })

  it('navigates to correct route when clicked', async () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })

    await wrapper.trigger('click')
    expect(mockRouter.push).toHaveBeenCalledWith('/strategy/1/supply')
  })

  it('navigates to start route when button is clicked', async () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })

    const button = wrapper.find('button')
    await button.trigger('click')
    expect(mockRouter.push).toHaveBeenCalledWith('/strategy/1/supply/start')
  })

  it('displays correct labels for supply type', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'supply',
      },
    })
    expect(wrapper.text()).toContain('Collateral')
    expect(wrapper.text()).toContain('Lend')
  })

  it('displays correct labels for borrow type', () => {
    const wrapper = mount(Strategy, {
      props: {
        strategy: mockStrategy,
        activeType: 'borrow',
      },
    })
    expect(wrapper.text()).toContain('Lock')
    expect(wrapper.text()).toContain('Borrow')
  })
})
