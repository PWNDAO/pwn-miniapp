<script setup lang="ts">
import type { Asset, Strategy } from '~/types'
import { useStrategy } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useErrors } from '~/composables/useErrors'
import { useWorldID } from '~/composables/useWorldID'
import { useBorrowSupplyStore } from '~/stores/useBorrowSupplyStore'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { getPairKey, getStrategyTitle, hasStrategyMoreAssets, hasStrategyMoreCollaterals } from '~/utils'

const router = useRouter()
const { setBorrowAsset, setLockAsset, resetSteps } = useBorrowSupplyStore()
const { borrowStep } = storeToRefs(useBorrowSupplyStore())

const id = computed(() => (router.currentRoute.value.params as { id: string }).id)

const { data: strategy } = useStrategy(id.value)

const { fetchStrategyStats, fetchLendingLoanByStrategy, fetchBorrowingLoanByStrategy, fetchProposals, fetchStrategyPrices } = useMyLoansStore()

const { verify, isVerified } = useWorldID()

const { checkBorrowStep, setupToastWatchers } = useErrors('borrow', id.value)

interface StepDef { name: 'asset' | 'collateral' | 'amount' | 'verify' | 'accept' }

onMounted(() => {
  resetSteps()
  fetchStrategyStats(id.value)
  fetchLendingLoanByStrategy(id.value)
  fetchBorrowingLoanByStrategy(id.value)
  fetchProposals(id.value)
  fetchStrategyPrices(strategy.value as Strategy)
})

const stepsList = computed<StepDef[]>(() => {
  if (!strategy.value || !strategy.value.terms)
    return []
  const list: StepDef[] = []
  const terms = strategy.value.terms

  if (hasStrategyMoreAssets(strategy.value)) {
    list.push({ name: 'asset' })
  }
  else {
    setBorrowAsset(terms.creditAssets[0] as Asset)
  }

  if (hasStrategyMoreCollaterals(strategy.value)) {
    list.push({ name: 'collateral' })
  }
  else {
    setLockAsset(terms.collateralAssets[0] as Asset)
  }

  list.push({ name: 'amount' })
  list.push({ name: 'verify' })
  list.push({ name: 'accept' })
  return list
})

const currentIndex = ref(0)

const stepInfo = computed(() => ({ currentStep: currentIndex.value + 1, totalSteps: stepsList.value.length }))

const ltv = computed(() => {
  return strategy.value?.terms.ltv[getPairKey(strategy.value)] ?? 'N/A'
})

function nextStep() {
  if (currentIndex.value < stepsList.value.length - 1)
    currentIndex.value++
}

function prevStep() {
  if (currentIndex.value === 0)
    router.back()
  else currentIndex.value--
}
function goToStep(type: 'asset' | 'collateral' | 'amount' | 'verify') {
  const idx = stepsList.value.findIndex(s => s.name === type)
  if (idx !== -1)
    currentIndex.value = idx
}

watch(
  () => borrowStep.value.borrow.asset,
  asset => asset && stepsList.value[currentIndex.value]?.name === 'asset' && nextStep(),
)
watch(
  () => borrowStep.value.lock.asset,
  asset => asset && stepsList.value[currentIndex.value]?.name === 'collateral' && nextStep(),
)

setupToastWatchers()

async function selectAmount() {
  if (!await checkBorrowStep()) {
    return
  }
  if (!isVerified.value) {
    goToStep('verify')
  }
  // await makeProposalCall()
}

function verifySuccess() {
  nextStep()
}

watch(isVerified, (verified) => {
  if (verified) {
    goToStep('amount')
  }
})

watch(currentIndex, async (index) => {
  if (index === stepsList.value.findIndex(s => s.name === 'verify')) {
    await verify()
  }
})

watch(currentIndex, (index) => {
  if (index === stepsList.value.findIndex(s => s.name === 'accept')) {
    console.log('accept')
    // console.log(proposals.value)
    console.log('borrowStep.value.borrow.amount', borrowStep.value.borrow.amount)
  }
})
</script>

<template>
  <div v-if="strategy">
    <SelectAsset
      v-if="stepsList[currentIndex]?.name === 'asset'"
      :steps="stepInfo"
      :title="`Borrow ${getStrategyTitle(strategy)}`"
      :assets="strategy.terms.creditAssets"
      :is-borrow="true"
      @back="prevStep"
      @select-asset="setBorrowAsset"
    />

    <SelectCollateral
      v-if="stepsList[currentIndex]?.name === 'collateral'"
      :steps="stepInfo"
      :title="`Borrow ${getStrategyTitle(strategy)}`"
      :collaterals="strategy.terms.collateralAssets"
      @back="prevStep"
      @select-collateral="setLockAsset"
    />

    <SelectAmountBorrow
      v-if="stepsList[currentIndex]?.name === 'amount'"
      :steps="stepInfo"
      :title="`Borrow ${getStrategyTitle(strategy)}`"
      :ltv="ltv"
      @confirm="selectAmount"
      @back="prevStep"
      @change-asset="goToStep"
    />

    <WorldID
      v-if="stepsList[currentIndex]?.name === 'verify'"
      :steps="stepInfo"
      :title="`Borrow ${getStrategyTitle(strategy)}`"
      @verify-success="verifySuccess"
      @back="prevStep"
    />

    <WorldID
      v-if="stepsList[currentIndex]?.name === 'accept'"
      :steps="stepInfo"
      :title="`Borrow ${getStrategyTitle(strategy)}`"
      @back="prevStep"
    />
  </div>
</template>
