<script setup lang="ts">
import type { Strategy } from '@pwndao/v1-core'
import { useStrategyProposals } from '@pwndao/v1-sdk-vue'
import { useRouter } from 'vue-router'
import { getPairKey } from '~/utils'

const props = defineProps<{
  strategy: Strategy
  onlyTerms?: boolean
  borrow?: boolean
}>()
const router = useRouter()

const { data: proposals, isLoading } = useStrategyProposals(props.strategy.id)

const apr = computed(() => {
  return props.strategy.terms.apr[getPairKey(props.strategy)] ?? 'N/A'
})

const ltv = computed(() => {
  return props.strategy.terms.ltv[getPairKey(props.strategy)] ?? 'N/A'
})

const hasAvailableSupply = computed(() => {
  if (isLoading.value)
    return false
  const lendingOffers = proposals.value?.filter(proposal => proposal.isOffer) ?? []
  return lendingOffers.length > 0
})

const hasAvailableRequests = computed(() => {
  if (isLoading.value)
    return false
  const borrowingRequests = proposals.value?.filter(proposal => !proposal.isOffer) ?? []
  return borrowingRequests.length > 0
})
</script>

<template>
  <div>
    <div border-1px border-app-border border-solid>
      <div border-b-1px border-app-border border-b-solid p-6px text-14px text-app-active screener>
        Terms
      </div>
      <div flex flex-col gap-16px p-16px>
        <div flex justify-between>
          <span text-14px text-app-inactive>APR (Annual rate):</span>
          <span text-16px text-app-active>{{ apr }}%</span>
        </div>
        <div flex justify-between>
          <span text-14px text-app-inactive>LTV (Loan-to-value):</span>
          <span text-16px text-app-active>{{ ltv }}%</span>
        </div>
        <div flex justify-between>
          <span text-14px text-app-inactive>Duration:</span>
          <span text-16px text-app-active>{{ strategy.terms.durationDays ?? 'N/A' }} days</span>
        </div>
        <div flex justify-between>
          <span text-14px text-app-inactive>Required certification:</span>
          <span text-16px text-app-active>Orb</span>
        </div>
      </div>
      <div v-if="!onlyTerms && (props.borrow && hasAvailableSupply || !props.borrow && hasAvailableRequests)" flex cursor-pointer gap-16px p-16px pt-5px>
        <Button
          v-if="props.borrow && hasAvailableSupply" app-base-button flex-1
          @click="() => router.push(`/strategy/${props.strategy.id}/borrow/start`)"
        >
          Borrow {{ strategy.terms.creditAssets[0].symbol }}
        </Button>
        <Button
          v-if="!props.borrow && hasAvailableRequests" app-base-button flex-1
          @click="() => router.push(`/strategy/${props.strategy.id}/supply/start`)"
        >
          Earn on {{ strategy.terms.collateralAssets[0].symbol }}
        </Button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
