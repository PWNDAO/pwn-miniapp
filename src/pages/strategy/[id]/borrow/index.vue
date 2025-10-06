<script setup lang="ts">
import type { Strategy, TableColumn, TableItem } from '~/types'
import { useStrategy } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'
import { formatUnits } from 'viem'
import { useRouter } from 'vue-router'
import { formatNumber, getPriceInUSD, getStrategyCollateralAssets, getStrategyCreditAssets } from '~/utils'

const router = useRouter()
const id = computed(() => (router.currentRoute.value.params as { id: string }).id)
const { data: strategy } = useStrategy(id.value)

const { fetchLendingLoanByStrategy, fetchBorrowingLoanByStrategy, fetchProposals, fetchStrategyPrices, fetchStrategyStats } = useMyLoansStore()
const { creditAssetPrices, activeBorrowedAmount, getYourBorrowingTable } = storeToRefs(useMyLoansStore())
const { resetSteps } = useBorrowSupplyStore()

onMounted(() => {
  resetSteps()
  fetchStrategyStats(id.value)
  fetchLendingLoanByStrategy(id.value)
  fetchBorrowingLoanByStrategy(id.value)
  fetchProposals(id.value)
  fetchStrategyPrices(strategy.value as Strategy)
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
</script>

<template>
  <div v-if="strategy" px-20px pb-90px>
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
        v-if="getYourBorrowingTable.length > 0"
        :strategy="strategy"
        :debt="`$${formatNumber(activeBorrowedAmount)}`"
        :remaining-request="`$${formatNumber(0)}`"
        :supply-more="true"
        :is-borrow="true"
        @cancel-supply="() => {}"
        @supply-more="() => {}"
      />
      <BasicTable
        v-if="getYourBorrowingTable.length > 0" :items="getYourBorrowingTable" :columns="activeLoansColumns"
        title="Active Loans" :rollable="false" active-loans
      />

      <Flow :strategy="strategy" borrow />
      <BasicTable :items="collateralAssets" :columns="assetsColumns" title="Collateral" :hide-header="true" :rollable="false" />
      <BasicTable :items="creditAssets" :columns="assetsColumns" title="Credit" :hide-header="true" :rollable="false" />
      <StrategyStats :strategy="strategy" :total-volume="totalVolume" :available-credit="availableCredit" />
    </div>
  </div>
</template>
