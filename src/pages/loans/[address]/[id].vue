<script setup lang="ts">
import type { TableColumn, TableItem } from '~/types'
import moment from 'moment'
import { storeToRefs } from 'pinia'
import { formatUnits } from 'viem'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { formatNumber } from '~/utils'

const router = useRouter()
const { fetchLoan, getTotalOfOneLoan } = useMyLoansStore()
const { loan } = storeToRefs(useMyLoansStore())
const { id: loanId } = useRoute().params as { id: string }
const { address: contractAddress } = useRoute().params as { address: string }
const { address } = storeToRefs(useWalletStore())
const currentTime = ref(Date.now())

onMounted(async () => {
  await fetchLoan(loanId, contractAddress)

  const timer = setInterval(() => {
    currentTime.value = Date.now()
  }, 1000)

  onUnmounted(() => {
    clearInterval(timer)
  })
})

const ltv = computed(() => {
  const rawLtv = Number(loan.value.creditData.ltv)
  return (rawLtv / 1_000_000) * 100
})

const apr = computed(() => {
  const rawApr = Number(loan.value.creditData.apr)
  return rawApr / 100
})

const maturity = computed(() => {
  return moment.duration(loan.value.duration, 'seconds').humanize()
})

const isExpired = computed(() => {
  return false
  // return loan.value.defaultDate * 1000 < currentTime.value
})

const deadline = computed(() => {
  const expiration = loan.value.defaultDate ?? 0

  if (expiration < currentTime.value) {
    return moment(loan.value.defaultDate * 1000).format('DD MMM, YYYY, hh:mm A')
  }

  const duration = moment.duration(moment(expiration * 1000).diff(currentTime.value))
  const days = Math.floor(duration.asDays())
  const hours = duration.hours()
  const minutes = duration.minutes()
  const seconds = duration.seconds()
  return `${days}d ${hours}h ${minutes}m ${seconds}s`
})

const owed = computed(() => {
  return formatNumber(getTotalOfOneLoan(loan.value), 2)
})

const collateralAssetPrice = computed(() => {
  return formatNumber(formatUnits(BigInt(loan.value.collateralAmount ?? 0), loan.value.collateral.decimals ?? 18), 4)
})

const assetsColumns = ref<TableColumn[]>([
  {
    field: 'asset',
    header: 'Assets (a-z)',
    sortable: true,
    special: 'asset',
  },
])

const collateralAssets = computed<TableItem[]>(() => [
  {
    logo: loan.value.collateral.thumbnailUrl,
    asset: `${collateralAssetPrice.value} ${loan.value.collateral.symbol}`,
    link: '#',
  },
])

const isLenderYou = computed(() => {
  return loan.value.loanOwner === address.value
})

const isBorrowerYou = computed(() => {
  return loan.value.borrower === address.value
})

const borrowers = computed<TableItem[]>(() => [
  {
    asset: isBorrowerYou.value ? 'You' : loan.value.borrower,
    link: '#',
  },
])

const lenders = computed<TableItem[]>(() => [
  {
    asset: isLenderYou.value ? 'You' : loan.value.loanOwner?.toString(),
    link: '#',
  },
])

async function handleRepay() {
  console.warn('repay')
}

async function handleClaim() {
  console.warn('claim')
}
</script>

<template>
  <div px-20px pb-90px>
    <div w-full flex items-center justify-between>
      <div flex cursor-pointer items-center gap-4px @click="() => router.back()">
        <i i-pwn-back h-10px w-10px text-12px text-app-inactive />
        <span text-14px text-app-inactive screener>back</span>
      </div>
      <div ml-8px text-16px text-app-active font-400 screener>
        Loan #{{ loanId }}
      </div>
      <div v-if="!isExpired" flex items-center gap-8px>
        <i i-pwn-positive h-14px w-14px />
        <span text-14px text-white font-400>Active</span>
      </div>
      <div v-else flex items-center gap-8px>
        <i i-pwn-defaulted h-14px w-14px />
        <span text-14px text-white font-400>Defaulted</span>
      </div>
    </div>
    <div my-10px h-1px w-full bg-app-border />
    <div v-if="loan.onChainId" flex flex-col gap-10px>
      <OneStatus v-if="!isExpired" :is-lender-you="isLenderYou" :is-borrower-you="isBorrowerYou" :deadline="deadline" :owed="owed" @repay="handleRepay" @claim="handleClaim" />
      <Terms :apr="apr" :ltv="ltv" :maturity="maturity" />
      <BasicTable
        :items="collateralAssets" :columns="assetsColumns" title="Collateral" :hide-header="true"
        :rollable="false" gray-title
      />
      <BasicTable
        :items="borrowers" :columns="assetsColumns" title="Borrower" :hide-header="true" :rollable="false"
        gray-title
      />
      <BasicTable
        :items="lenders" :columns="assetsColumns" title="Lender" :hide-header="true" :rollable="false"
        gray-title
      />
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
