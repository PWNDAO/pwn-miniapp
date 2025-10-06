<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useBorrowSupplyStore } from '~/stores/useBorrowSupplyStore'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { useWalletStore } from '~/stores/useWalletStore'
import { getPriceInUSD } from '~/utils'

const props = defineProps<{
  title: string
  steps: {
    currentStep: number
    totalSteps: number
  }
  ltv: string | number
}>()
const emit = defineEmits<{
  (e: 'back'): void
  (e: 'changeAsset', type: 'asset' | 'collateral'): void
  (e: 'confirm'): void
}>()

const { borrowStep } = storeToRefs(useBorrowSupplyStore())
const { getAssetBalance } = useWalletStore()
const { isConnected } = storeToRefs(useWalletStore())
const { creditAssetPrices, collateralAssetPrices } = storeToRefs(useMyLoansStore())

async function confirm() {
  emit('confirm')
}

const borrowPriceInDollars = computed(() => {
  const assetPrice = creditAssetPrices.value.find(assetPrice => assetPrice.address === borrowStep.value.borrow.asset?.address)
  return getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', borrowStep.value.borrow.amount)
})

const collateralPriceInDollars = computed(() => {
  const assetPrice = collateralAssetPrices.value.find(assetPrice => assetPrice.address === borrowStep.value.lock.asset?.address)
  return getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', borrowStep.value.lock.amount)
})

// compute collateral base on credit and LTV
const isUpdatingFromBorrow = ref(false)
const isUpdatingFromCollateral = ref(false)

watch(() => borrowStep.value.borrow.amount, () => {
  if (isUpdatingFromCollateral.value)
    return
  // Collateral = Credit ÷ LTV
  const collateralAmount = borrowPriceInDollars.value / (Number(props.ltv) / 100)
  isUpdatingFromBorrow.value = true
  borrowStep.value.lock.amount = Number(collateralAmount.toFixed(borrowStep.value.lock.asset?.decimals))
  nextTick(() => {
    isUpdatingFromBorrow.value = false
  })
})

watch(() => borrowStep.value.lock.amount, () => {
  if (isUpdatingFromBorrow.value)
    return

  // Collateral = Credit ÷ LTV
  const creditAmount = collateralPriceInDollars.value * (Number(props.ltv) / 100)
  isUpdatingFromCollateral.value = true
  borrowStep.value.borrow.amount = Number(creditAmount.toFixed(borrowStep.value.borrow.asset?.decimals))
  nextTick(() => {
    isUpdatingFromCollateral.value = false
  })
})
</script>

<template>
  <div px-20px>
    <div border-b-1px border-app-border border-b-solid pb-12px text-center text-16px text-app-active font-400 screener>
      {{ props.title }}
    </div>
    <div mt-12px>
      <div flex items-center justify-between>
        <span text-14px text-app-inactive>Step {{ props.steps.currentStep }} of {{ props.steps.totalSteps }}</span>
        <i i-pwn-close ml-auto h-18px w-18px cursor-pointer @click="emit('back')" />
      </div>
      <div border-b-1px border-app-border border-b-solid pb-8px pt-10px text-18px text-app-active font-400 screener>
        Select Amount
      </div>
      <div mb-10px h-1px w-full border-b-1px border-b-solid bg-app-border />
      <div flex flex-col gap-12px>
        <!-- CREDIT -->
        <span text-16px text-app-inactive font-400 screener>Borrow</span>
        <BasicInput
          v-model="borrowStep.borrow.amount"
          :sub-value="`$${borrowPriceInDollars}`"
          :asset="borrowStep.borrow.asset"
          :is-max="false"
          @change-asset="emit('changeAsset', 'asset')"
        />
      </div>
      <div mb-10px mt-16px flex items-center justify-center>
        <i i-pwn-x h-16px w-16px />
      </div>
      <div flex flex-col gap-12px>
        <!-- COLLATERAL -->
        <div flex items-center justify-between>
          <span text-16px text-app-inactive font-400 screener>Lock</span>
          <div v-if="isConnected" flex items-center gap-4px>
            <i i-pwn-wallet h-14px w-14px />
            <span mr-5px text-14px text-app-inactive font-400 underline>
              {{ getAssetBalance(borrowStep.lock.asset?.address) }}
              {{ borrowStep.lock.asset?.symbol }}
            </span>
            <Button app-base-button h-18px w-30px border-none text-12px @click="borrowStep.lock.amount = getAssetBalance(borrowStep.lock.asset?.address)">
              MAX
            </Button>
          </div>
          <div v-else flex items-center gap-4px>
            <span cursor-pointer text-14px text-app-inactive font-400 underline screener>
              Connect
            </span>
            <i i-pwn-wallet h-14px w-14px />
          </div>
        </div>
        <BasicInput
          v-model="borrowStep.lock.amount"
          :sub-value="`$${collateralPriceInDollars}`"
          :asset="borrowStep.lock.asset"
          :is-max="false"
          @change-asset="emit('changeAsset', 'collateral')"
        />
      </div>
      <Button
        mt-24px app-base-button w-full flex items-center justify-center py-12px
        @click="confirm"
      >
        Verify and Borrow
      </Button>
    </div>
  </div>
</template>

<style scoped>

</style>
