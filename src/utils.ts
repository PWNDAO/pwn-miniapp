import type { Strategy } from '@pwndao/v1-core'
import type { Asset } from '~/types'
import { useAssetPrice } from '@pwndao/v1-sdk-vue'
import { formatUnits } from 'viem'
import { computed } from 'vue'

export function formatNumber(number: number | string | bigint, decimals: number = 2) {
  const num = typeof number === 'string' || typeof number === 'bigint'
    ? Number(number)
    : number
  if (Number.isNaN(num) || num === 0 || num === 0.0 || !num) {
    return '0.00'
  }
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function getPairKey(strategy: Strategy) {
  const [firstCollateralAsset] = strategy.terms.collateralAssets
  const [firstCreditAsset] = strategy.terms.creditAssets
  if (!firstCollateralAsset || !firstCreditAsset) {
    return 'N/A'
  }
  return `${firstCollateralAsset.address}/${firstCollateralAsset.chainId}-${firstCreditAsset.address}/${firstCreditAsset.chainId}`
}

export function getPriceInUSD(usd_amount: string, amount: string | number) {
  // const yourSupply = '900000000000000100' // your supply
  // const totalAsked = '2000000000000000000' // total asked
  // const totalCommited = '64215000000000017847' // total supplied
  // const totalUtilized = '63315000000000017747' // total supplied - your supply
  // const formated = Number.parseFloat(formatUnits(BigInt(totalCommited), asset.contract.decimals ?? 18))
  const formattedAmount = typeof amount === 'string' ? Number.parseFloat(amount) : amount
  return Number.parseFloat(usd_amount) * formattedAmount
}

export function getAssetPrice(asset: Asset) {
  const { data: price } = useAssetPrice(asset)
  const formattedPrice = computed(() => {
    return `$${formatUnits(price.value ?? 0n, asset.decimals)}`
  })
  return formattedPrice.value
}

export function getStrategyCreditAssets(strategy: Strategy) {
  return strategy.terms.creditAssets
}

export function getStrategyCollateralAssets(strategy: Strategy) {
  return strategy.terms.collateralAssets
}

export function hasStrategyMoreAssets(strategy: Strategy) {
  return strategy.terms.creditAssets.length > 1
}

export function hasStrategyMoreCollaterals(strategy: Strategy) {
  return strategy.terms.collateralAssets.length > 1
}

export function getStrategyTitle(strategy: Strategy) {
  if (strategy && strategy.terms?.creditAssets?.length > 0) {
    return `${strategy.terms.creditAssets[0].symbol} at ${strategy.terms.ltv[getPairKey(strategy)]}% and ${strategy.terms.apr[getPairKey(strategy)]}% APR`
  }
  return ''
}
