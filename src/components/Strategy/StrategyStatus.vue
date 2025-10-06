<script setup lang="ts">
import type { Strategy } from '@pwndao/v1-core'

const props = defineProps<{
  strategy: Strategy // Strategy object
  isBorrow?: boolean // If true, the strategy is a borrow strategy

  yourSupply?: string // Your supply amount -> supply state
  inActiveLoans?: string // Your in active loans amount -> supply state

  debt?: string // Your debt amount -> borrow state
  remainingRequest?: string // Your remaining request amount -> borrow state
}>()

const emit = defineEmits<{
  (e: 'cancelSupply'): void
  (e: 'supplyMore'): void
  (e: 'repayAll'): void
  (e: 'borrowMore'): void
  (e: 'cancelRequest'): void
}>()
</script>

<template>
  <div border-1px border-app-border border-solid>
    <div border-b-1px border-app-border border-b-solid p-6px text-14px text-app-active screener>
      Status
    </div>
    <div flex flex-col gap-16px p-16px>
      <div v-if="props.isBorrow" flex flex-col gap-16px>
        <div flex justify-between>
          <span text-14px text-app-inactive>Debt:</span>
          <span text-16px text-app-active>
            {{ props.debt }}
          </span>
        </div>
        <div flex justify-between>
          <span text-14px text-app-inactive>Remaining request:</span>
          <span text-16px text-app-active>
            {{ props.remainingRequest }}
          </span>
        </div>
      </div>
      <div v-if="!props.isBorrow" flex flex-col gap-16px>
        <div flex justify-between>
          <span text-14px text-app-inactive>Your supply:</span>
          <span text-16px text-app-active>
            {{ props.yourSupply }}
          </span>
        </div>
        <div flex justify-between>
          <span text-14px text-app-inactive>In active loans:</span>
          <span text-16px text-app-active>
            {{ props.inActiveLoans }}
          </span>
        </div>
      </div>
      <div v-if="props.isBorrow">
        <!-- If no remaining request -->
        <div v-if="props.remainingRequest === '$0.00'" flex justify-between gap-8px>
          <Button app-base-button h-50px flex-1 @click="() => { emit('repayAll') }">
            Repay All
          </Button>
          <Button app-base-button h-50px flex-1 @click="() => { emit('borrowMore') }">
            Borrow more
          </Button>
        </div>
        <div v-else flex justify-between gap-8px>
          <Button app-base-button h-50px flex-1 @click="() => { emit('repayAll') }">
            Repay All
          </Button>
          <!-- <Button flex-2 h-50px app-base-button-cancel @click="() => { emit('cancelRequest') }">
            Cancel request
          </Button> -->
        </div>
      </div>
      <div v-else flex justify-between gap-8px>
        <!-- <Button app-base-button h-50px flex-1 @click="() => { emit('supplyMore') }">
          Supply more
        </Button> -->
        <Button h-50px flex-1 app-base-button-cancel @click="() => { emit('cancelSupply') }">
          Cancel
        </Button>
      </div>
    </div>
  </div>
</template>
