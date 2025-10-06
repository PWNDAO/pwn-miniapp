<script setup lang="ts">
import type { Strategy } from '@pwndao/v1-core'
import { useStrategyProposals } from '@pwndao/v1-sdk-vue'
import { useRouter } from 'vue-router'
import { getPairKey } from '~/utils'

const props = defineProps<{
  strategy: Strategy
  activeType: 'supply' | 'borrow'
}>()

const router = useRouter()
const { data: proposals, isLoading } = useStrategyProposals(props.strategy.id)

function getButtonText() {
  if (props.activeType === 'supply') {
    return `Earn ${props.strategy.terms.apr[getPairKey(props.strategy)]}% APR on ${props.strategy.terms.creditAssets[0].symbol}`
  }
  return `Borrow ${props.strategy.terms.creditAssets[0].symbol} at ${props.strategy.terms.apr[getPairKey(props.strategy)]}% APR`
}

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

const isAvailable = computed(() => {
  if (props.activeType === 'borrow') {
    return hasAvailableSupply.value
  }
  return hasAvailableRequests.value
})
</script>

<template>
  <div
    cursor-pointer border-1px border-app-border border-solid p-16px
    @click="() => router.push(`/strategy/${strategy.id}/${props.activeType}`)"
  >
    <div flex items-center justify-between gap-6px>
      <span text-14px text-app-active>{{ props.strategy.name }}</span>
      <span flex items-center gap-2px text-14px text-app-inactive screener>
        {{ props.activeType === 'supply' ? 'Borrowers:' : 'Requires:' }}
        <i i-pwn-orb mx-3px h-11px w-11px flex />
        <span text-14px text-app-active supreme>Orb</span>
      </span>
    </div>
    <div my-10px h-1px w-full bg-app-border />
    <div mr-20px flex items-start justify-between>
      <div flex flex-col gap-24px>
        <div flex flex-col gap-2px>
          <span text-13px text-app-inactive screener>
            {{ props.activeType === 'supply' ? 'Collateral' : 'Lock' }}
          </span>
          <div flex items-center gap-5px>
            <a target="_blank" flex items-center gap-4px>
              <img
                :src="strategy.terms.collateralAssets[0].icon"
                :alt="strategy.terms.collateralAssets[0].symbol" h-16px w-16px
              >
              <span text-18px text-app-active>{{ strategy.terms.collateralAssets[0].symbol }}</span>
            </a>
          </div>
        </div>
        <div flex flex-col gap-2px>
          <span text-14px text-app-inactive screener>
            LTV
          </span>
          <div text-18px text-app-active>
            {{ strategy.terms.ltv[getPairKey(strategy)] ?? 'N/A' }}%
          </div>
          <!-- <div flex items-center gap-2px>
            <i i-pwn-rewards h-12px w-12px />
            <span text-12px text-app-green line-height-14px>earn rewards</span>
          </div> -->
        </div>
      </div>
      <div flex flex-col gap-24px>
        <div flex flex-col gap-2px>
          <span text-14px text-app-inactive screener>
            {{ props.activeType === 'supply' ? 'Lend' : 'Borrow' }}
          </span>
          <div flex flex-col items-start gap-2px>
            <a
              v-for="(asset, index) in strategy.terms.creditAssets" :key="index"
              target="_blank" flex items-center
              gap-4px text-14px text-white no-underline
            >
              <img
                :src="asset.icon"
                h-16px w-16px
              >
              <span text-18px text-app-active>{{ asset.symbol }}</span>
            </a>
          </div>
        </div>
        <div flex flex-col gap-2px>
          <span text-14px text-app-inactive screener>
            Max Duration
          </span>
          <div text-18px text-app-active>
            {{ strategy.terms.durationDays }} days
          </div>
        </div>
      </div>
    </div>
    <div mt-20px flex gap-8px>
      <Button
        :disabled="!isAvailable"
        app-base-button flex-1
        @click.stop="() => router.push(`/strategy/${strategy.id}/${props.activeType}/start`)"
      >
        {{ getButtonText() }}
      </Button>
    </div>
  </div>
</template>

<style scoped></style>
