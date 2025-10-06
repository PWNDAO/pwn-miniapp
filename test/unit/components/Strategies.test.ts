import type { Strategy } from '~/types'
import { ProposalType } from '@pwndao/v1-core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Strategies from '~/components/Strategies.vue'

const mockStrategies: Strategy[] = [
  {
    id: '1',
    name: 'Strategy One',
    description: '',
    lendingStats: {
      totalCommittedAmount: BigInt(1000000000000000000),
      totalUtilizedAmount: BigInt(1000000000000000000),
      totalAvailableAmount: BigInt(1000000000000000000),
    },
    borrowingStats: {
      totalBorrowedAmount: BigInt(1000000000000000000),
      totalRepaidAmount: BigInt(1000000000000000000),
      totalDefaultedAmount: BigInt(1000000000000000000),
      activeBorrowedAmount: BigInt(1000000000000000000),
    },
    terms: {
      creditAssets: [{
        symbol: 'TOKEN1',
        icon: 'icon1.png',
        decimals: 18,
        address: '0x1',
        chainId: 1,
        isNative: false,
        category: 0,
      }],
      collateralAssets: [{
        symbol: 'TOKEN2',
        icon: 'icon2.png',
        decimals: 18,
        address: '0x2',
        chainId: 1,
        isNative: false,
        category: 1,
      }],
      ltv: { '0x2/1-0x1/1': 80 },
      apr: { '0x2/1-0x1/1': 5 },
      durationDays: 30,
      expirationDays: 30,
    },
    type: ProposalType.Elastic,
    curator: {
      id: 1,
      name: 'Curator One',
      avatar: 'avatar1.png',
      description: 'Curator One Description',
    },
  },
]

describe('strategies Component', () => {
  it('renders a list of strategies', () => {
    const wrapper = mount(Strategies, {
      props: {
        strategies: mockStrategies,
        activeType: 'supply',
      },
      global: {
        stubs: ['Strategy'],
      },
    })
    expect(wrapper.findAllComponents({ name: 'Strategy' }).length).toBe(1)
  })
})
