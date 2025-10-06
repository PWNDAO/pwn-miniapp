import type { AddressString } from '@pwndao/sdk-core'
import type { Strategy as StrategyType } from '~/types'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  formatNumber,
  getPairKey,
  getPriceInUSD,
  getStrategyCollateralAssets,
  getStrategyCreditAssets,
  getStrategyTitle,
  hasStrategyMoreAssets,
  hasStrategyMoreCollaterals,
} from '~/utils'

const pinia = createPinia()
setActivePinia(pinia)

const mockGetAsset = vi.fn()

vi.mock('~/stores/wallet', () => ({
  useWalletStore: () => ({
    getAsset: mockGetAsset,
  }),
}))

describe('utility Functions', () => {
  beforeEach(() => {
    mockGetAsset.mockReset()
    mockGetAsset.mockImplementation((_address: AddressString) => ({
      latest_price: {
        price: {
          usd_amount: '1000.00',
        },
      },
      contract: {
        decimals: 18,
      },
    }))
  })

  describe('formatNumber', () => {
    it('formats number with default decimals', () => {
      expect(formatNumber(1234.5678)).toBe('1,234.57')
    })

    it('formats number with custom decimals', () => {
      expect(formatNumber(1234.5678, 4)).toBe('1,234.5678')
    })

    it('handles string input', () => {
      expect(formatNumber('1234.5678')).toBe('1,234.57')
    })

    it('handles bigint input', () => {
      expect(formatNumber(BigInt(1234))).toBe('1,234.00')
    })

    it('returns 0.00 for NaN', () => {
      expect(formatNumber('invalid')).toBe('0.00')
    })
  })

  describe('getPairKey', () => {
    const mockStrategy: StrategyType = {
      terms: {
        collateralAssets: [{
          address: '0x123',
          chainId: 1,
        }],
        creditAssets: [{
          address: '0x456',
          chainId: 1,
        }],
      },
    } as unknown as StrategyType

    it('returns correct pair key', () => {
      expect(getPairKey(mockStrategy)).toBe('0x123/1-0x456/1')
    })

    it('returns N/A when assets are missing', () => {
      const emptyStrategy: StrategyType = {
        terms: {
          collateralAssets: [],
          creditAssets: [],
        },
      } as unknown as StrategyType
      expect(getPairKey(emptyStrategy)).toBe('N/A')
    })
  })

  describe('getPriceInUSD', () => {
    it('handles zero amount', () => {
      expect(getPriceInUSD('0x123', '0')).toBe('0.00')
    })

    it('handles missing asset', () => {
      mockGetAsset.mockReturnValueOnce(null)
      expect(getPriceInUSD('0x123', '1.5')).toBe('0.00')
    })
  })

  describe('strategy Asset Functions', () => {
    const mockStrategy: StrategyType = {
      terms: {
        creditAssets: [
          { address: '0x1', chainId: 1, symbol: 'TOKEN1' },
          { address: '0x2', chainId: 1, symbol: 'TOKEN2' },
        ],
        collateralAssets: [
          { address: '0x3', chainId: 1, symbol: 'TOKEN3' },
          { address: '0x4', chainId: 1, symbol: 'TOKEN4' },
        ],
        ltv: { '0x3/1-0x1/1': 80 },
        apr: { '0x3/1-0x1/1': 5 },
      },
    } as unknown as StrategyType

    it('getStrategyCreditAssets returns credit assets', () => {
      expect(getStrategyCreditAssets(mockStrategy)).toEqual(mockStrategy.terms.creditAssets)
    })

    it('getStrategyCollateralAssets returns collateral assets', () => {
      expect(getStrategyCollateralAssets(mockStrategy)).toEqual(mockStrategy.terms.collateralAssets)
    })

    it('hasStrategyMoreAssets returns true for multiple credit assets', () => {
      expect(hasStrategyMoreAssets(mockStrategy)).toBe(true)
    })

    it('hasStrategyMoreCollaterals returns true for multiple collateral assets', () => {
      expect(hasStrategyMoreCollaterals(mockStrategy)).toBe(true)
    })

    it('getStrategyTitle returns formatted title', () => {
      expect(getStrategyTitle(mockStrategy)).toBe('TOKEN1 at 80% and 5% APR')
    })
  })
})
