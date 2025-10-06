<script setup lang="ts">
import type { Asset, Strategy } from '~/types'
import { useStrategy } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useErrors } from '~/composables/useErrors'
import { useBorrowSupplyStore } from '~/stores/useBorrowSupplyStore'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { getStrategyTitle, hasStrategyMoreAssets } from '~/utils'

const router = useRouter()
const { setSupplyAsset, resetSteps } = useBorrowSupplyStore()
const { supplyStep, successfulCreateProposal } = storeToRefs(useBorrowSupplyStore())

const id = computed(() => (router.currentRoute.value.params as { id: string }).id)

const { fetchStrategyStats, fetchLendingLoanByStrategy, fetchBorrowingLoanByStrategy, fetchProposals, fetchStrategyPrices } = useMyLoansStore()

const { data: strategy } = useStrategy(id.value)

// const { makeProposalCall } = useProposal(strategy.value as Strategy)
const { checkSupplyStep, setupToastWatchers } = useErrors('supply', id.value)

// const { data: proposalsToAccept } = useStrategyProposals(id.value)

// const { address } = storeToRefs(useWalletStore())

onMounted(() => {
  resetSteps()
  fetchStrategyStats(id.value)
  fetchLendingLoanByStrategy(id.value)
  fetchBorrowingLoanByStrategy(id.value)
  fetchProposals(id.value)
  fetchStrategyPrices(strategy.value as Strategy)
})

const currentIndex = ref(0)

interface StepDef { name: 'asset' | 'amount' }
const stepsList = computed<StepDef[]>(() => {
  if (!strategy.value || !strategy.value.terms)
    return []
  const list: StepDef[] = []

  if (hasStrategyMoreAssets(strategy.value)) {
    list.push({ name: 'asset' })
  }
  else {
    setSupplyAsset(strategy.value.terms.creditAssets[0] as Asset)
  }

  list.push({ name: 'amount' })
  return list
})

const stepInfo = computed(() => ({ currentStep: currentIndex.value + 1, totalSteps: stepsList.value.length }))

function nextStep() {
  if (currentIndex.value < stepsList.value.length - 1)
    currentIndex.value++
}
function prevStep() {
  if (currentIndex.value === 0)
    router.back()
  else currentIndex.value--
}

function goToStep(type: 'asset' | 'amount') {
  const idx = stepsList.value.findIndex(s => s.name === type)
  if (idx !== -1)
    currentIndex.value = idx
}

setupToastWatchers()

watch(
  () => supplyStep.value.asset,
  asset => asset && stepsList.value[currentIndex.value]?.name === 'asset' && nextStep(),
)

watch(
  () => strategy.value,
  (str) => {
    if (str && stepsList.value.length === 1) {
      goToStep('amount')
    }
  },
  { immediate: true },
)

async function approveSecondStep() {
  if (!await checkSupplyStep()) {
    return
  }
  console.log('approveSecondStep')
}

watch(
  () => successfulCreateProposal.value,
  (success) => {
    if (success) {
      router.push({
        path: `/strategy/${id.value}/supply`,
        query: {
          success: 'true',
        },
      })
    }
  },
)
</script>

<template>
  <div v-if="strategy">
    <SelectAsset
      v-if="stepsList[currentIndex]?.name === 'asset'"
      :steps="stepInfo"
      :title="`Lend ${getStrategyTitle(strategy)}`"
      :assets="strategy.terms.creditAssets"
      @back="prevStep"
      @select-asset="setSupplyAsset"
    />
    <SelectAmount
      v-if="stepsList[currentIndex]?.name === 'amount' && supplyStep.asset"
      v-model="supplyStep"
      :steps="stepInfo"
      :title="`Lend ${getStrategyTitle(strategy)}`"
      @back="prevStep"
      @confirm="approveSecondStep"
      @change-asset="goToStep('asset')"
    />
  </div>
</template>
