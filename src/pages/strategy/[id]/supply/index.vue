<script setup lang="ts">
import type { AddressString } from '@pwndao/sdk-core'
import type { Strategy, TableColumn, TableItem } from '~/types'
import { useRevokeNonces, useStrategy } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'
import { formatUnits } from 'viem'
import { useRouter } from 'vue-router'
import { formatNumber, getPriceInUSD, getStrategyCollateralAssets, getStrategyCreditAssets } from '~/utils'

const router = useRouter()
const id = computed(() => (router.currentRoute.value.params as { id: string }).id)
const { data: strategy } = useStrategy(id.value)

const { fetchLendingLoanByStrategy, fetchBorrowingLoanByStrategy, fetchProposals, fetchStrategyPrices, fetchStrategyStats } = useMyLoansStore()
const { proposals, creditAssetPrices, supplyUsdStrategy, getTotalYourSupply, getYourLendingTable } = storeToRefs(useMyLoansStore())

const { mutate } = useRevokeNonces()

onMounted(async () => {
  fetchStrategyStats(id.value)
  fetchLendingLoanByStrategy(id.value)
  fetchBorrowingLoanByStrategy(id.value)
  fetchProposals(id.value)
  fetchStrategyPrices(strategy.value as Strategy)
  // await freeUserNonces(strategy.value?.lendingStats.revokeNonceContract ?? '')
})

const totalVolume = computed(() => {
  const creditAsset = strategy.value?.terms.creditAssets[0]
  if (!creditAsset || !strategy.value?.lendingStats.totalCommittedAmount || !creditAssetPrices.value[0])
    return '$0.00'
  const formattedAmount = formatUnits(BigInt(strategy.value?.lendingStats.totalCommittedAmount ?? 0), creditAsset.decimals ?? 18)
  const collateralPrice = getPriceInUSD(creditAssetPrices.value[0].best_price?.price.usd_amount ?? '0', formattedAmount)
  return `$${formatNumber(collateralPrice)}`
})

const availableCredit = computed(() => {
  const creditAsset = strategy.value?.terms.creditAssets[0]
  if (!creditAsset || !strategy.value?.lendingStats.totalAvailableAmount || !creditAssetPrices.value[0])
    return '$0.00'
  const formattedAmount = formatUnits(BigInt(strategy.value?.lendingStats.totalAvailableAmount ?? 0), creditAsset.decimals ?? 18)
  const collateralPrice = getPriceInUSD(creditAssetPrices.value[0].best_price?.price.usd_amount ?? '0', formattedAmount)
  return `$${formatNumber(collateralPrice)}`
})

const assetsColumns = ref<TableColumn[]>([
  {
    field: 'asset',
    header: 'Assets (a-z)',
    sortable: true,
    special: 'asset',
  },
])

const creditAssets = computed<TableItem[]>(() => [
  ...getStrategyCreditAssets(strategy.value as Strategy).map(credit => ({
    logo: credit.icon,
    asset: credit.symbol,
    verified: true,
    desc: credit.name,
    link: '#',
  })),
])

const collateralAssets = computed<TableItem[]>(() => [
  ...getStrategyCollateralAssets(strategy.value as Strategy).map(credit => ({
    logo: credit.icon,
    asset: credit.symbol,
    verified: true,
    desc: credit.name,
    link: '#',
  })),
])

const activeLoansColumns = ref<TableColumn[]>([
  {
    field: 'id',
    header: 'ID',
    sortable: false,
  },
  {
    field: 'value',
    header: 'Value',
    sortable: false,
  },
  {
    field: 'maturity',
    header: 'Maturity',
    sortable: false,
  },
])

const proposalNonces = computed(() => {
  if (proposals.value) {
    return proposals.value.map(proposal => proposal.proposalSpecificData.nonce)
  }
  return []
})

function revokeNonces() {
  if (proposals.value) {
    mutate({
      proposalNonces: proposalNonces.value as unknown as bigint[],
      chainId: proposals.value[0]?.chainId,
      owner: proposals.value[0]?.proposer as AddressString,
      nonceSpace: proposals.value[0]?.proposalSpecificData.nonceSpace as unknown as bigint,
    })
  }
}

function supplyMore() {
  router.push(`/strategy/${id.value}/supply/start`)
}
</script>

<template>
  <div v-if="strategy" mx-20px pb-90px>
    <div w-full flex items-center justify-between>
      <div flex cursor-pointer items-center gap-4px @click="() => router.back()">
        <i i-pwn-back h-10px w-10px text-12px text-app-inactive />
        <span text-14px text-app-inactive screener>back</span>
      </div>
      <div ml-8px text-16px text-app-active font-400 screener>
        {{ strategy.name }}
      </div>
    </div>
    <div my-10px h-1px w-full bg-app-border />
    <div flex flex-col gap-15px pb-40px>
      <StrategyStatus
        v-if="getYourLendingTable.length > 0"
        :strategy="strategy"
        :your-supply="`$${formatNumber(supplyUsdStrategy)}`"
        :in-active-loans="`$${formatNumber(getTotalYourSupply)}`"
        @cancel-supply="revokeNonces"
        @supply-more="supplyMore"
      />
      <BasicTable
        v-if="getYourLendingTable.length > 0"
        :items="getYourLendingTable" :columns="activeLoansColumns"
        title="Active Loans" :rollable="false" active-loans
      />
      <Flow :strategy="strategy" :borrow="false" />
      <BasicTable
        :items="collateralAssets" :columns="assetsColumns" title="Collateral" :hide-header="true"
        :rollable="false"
      />
      <BasicTable :items="creditAssets" :columns="assetsColumns" title="Credit" :hide-header="true" :rollable="false" />
      <StrategyStats :strategy="strategy" :total-volume="totalVolume" :available-credit="availableCredit" />
    </div>
  </div>
</template>
