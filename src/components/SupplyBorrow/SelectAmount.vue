<script setup lang="ts">
import type { SupplyStep } from '~/types'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { useWalletStore } from '~/stores/useWalletStore'
import { getPriceInUSD } from '~/utils'

const props = defineProps<{
  title: string
  steps: {
    currentStep: number
    totalSteps: number
  }
  modelValue: SupplyStep
}>()
const emit = defineEmits<{
  (e: 'back'): void
  (e: 'changeAsset'): void
  (e: 'confirm'): void
  (e: 'update:modelValue', value: SupplyStep): void
}>()

const { getAssetBalance } = useWalletStore()
const { creditAssetPrices } = storeToRefs(useMyLoansStore())

const localValue = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

async function confirm() {
  emit('confirm')
}

const priceInDollars = computed(() => {
  const assetPrice = creditAssetPrices.value.find(assetPrice => assetPrice.address === localValue.value.asset?.address)
  return getPriceInUSD(assetPrice?.best_price?.price.usd_amount ?? '0', localValue.value.amount)
})
</script>

<template>
  <div px-20px>
    <div border-b-1px border-app-border border-b-solid pb-12px text-center text-14px text-app-active font-bold screener>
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
    </div>
    <div>
      <div flex items-center justify-between pb-8px pt-24px>
        <span text-app-lightGray text-14px font-400 screener>Lend {{ modelValue.asset?.name }}</span>
        <div
          flex
          items-center
          justify-between
          gap-4px
          @click="emit('update:modelValue', { ...localValue, amount: getAssetBalance(modelValue.asset?.address) })"
        >
          <i i-pwn-wallet h-14px w-14px />
          <span text-app-lightgray text-14px underline>
            {{ getAssetBalance(modelValue.asset?.address).toFixed(3) }} {{ modelValue.asset?.symbol }}
          </span>
        </div>
      </div>
      <!-- calculate sub-value base on LTV at asset -->
      <BasicInput
        v-model="localValue.amount"
        :asset="localValue.asset"
        :sub-value="`$${priceInDollars}`"
        :is-max="true"
        @max="() => {
          emit('update:modelValue', { ...localValue, amount: getAssetBalance(localValue.asset?.address) })
        }"
        @change-asset="emit('changeAsset')"
      />
      <div mt-15px text-16px text-app-active>
        Total: <span text-14px> ${{ priceInDollars }} </span>
      </div>
      <Button mt-24px app-base-button w-full flex items-center justify-center @click="confirm">
        Confirm
      </Button>
    </div>
  </div>
</template>

<style scoped>

</style>
