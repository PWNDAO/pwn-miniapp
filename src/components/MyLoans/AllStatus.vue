<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useMyLoansStore } from '~/stores/useMyLoansStore'
import { formatNumber } from '~/utils'

const emit = defineEmits<{
  (e: 'repay'): void
  (e: 'claim'): void
  (e: 'stop'): void
}>()
const { activePage } = storeToRefs(useMyLoansStore())
const { getNextDefaultCountdown } = storeToRefs(useMyLoansStore())
// const { supplyUsd } = storeToRefs(useMyLoansStore())
const { debtUsd } = storeToRefs(useMyLoansStore())
const { activeLoansUsd } = storeToRefs(useMyLoansStore())
const { collateralUsd } = storeToRefs(useMyLoansStore())
const { getActiveLoansCount } = storeToRefs(useMyLoansStore())

const isRepaying = ref(false)
const isClaiming = ref(false)
const isStopping = ref(false)

async function handleRepay() {
  isRepaying.value = true
  try {
    emit('repay')
  }
  finally {
    isRepaying.value = false
  }
}

async function handleClaim() {
  isClaiming.value = true
  try {
    emit('claim')
  }
  finally {
    isClaiming.value = false
  }
}

async function handleStop() {
  isStopping.value = true
  try {
    emit('stop')
  }
  finally {
    isStopping.value = false
  }
}
</script>

<template>
  <div border-1px border-app-border border-solid>
    <div border-b-1px border-app-border border-b-solid p-6px text-14px text-app-active screener>
      Status
    </div>
    <div flex flex-col gap-16px p-16px>
      <!-- <div v-if="activePage === 'lending'" flex items-center justify-between>
        <span text-14px text-app-inactive>In supply:</span>
        <div v-if="!supplyUsd" bg-app-greenBackground h-2px w-60px overflow-hidden rounded-full>
          <div class="loading-bar h-2px w-20px rounded-full bg-[#00FFE0]" />
        </div>
        <span v-else text-16px text-app-active>${{ formatNumber(supplyUsd, 2) }}</span>
      </div> -->
      <div v-if="activePage === 'borrowing'" flex items-center justify-between>
        <span text-14px text-app-inactive>Debt:</span>
        <div v-if="!debtUsd" bg-app-greenBackground h-2px w-60px overflow-hidden rounded-full>
          <div class="loading-bar h-2px w-20px rounded-full bg-[#00FFE0]" />
        </div>
        <span v-else text-16px text-app-active>${{ formatNumber(debtUsd, 2) }}</span>
      </div>
      <div v-if="activePage === 'lending'" flex items-center justify-between>
        <span text-14px text-app-inactive>In active loans:</span>
        <div v-if="!activeLoansUsd" bg-app-greenBackground h-2px w-60px overflow-hidden rounded-full>
          <div class="loading-bar h-2px w-20px rounded-full bg-app-green" />
        </div>
        <span v-else text-16px text-app-active>${{ formatNumber(activeLoansUsd) }}</span>
      </div>
      <div flex items-center justify-between>
        <span text-14px text-app-inactive>Collateral value:</span>
        <div v-if="!collateralUsd" bg-app-greenBackground h-2px w-60px overflow-hidden rounded-full>
          <div class="loading-bar h-2px w-20px rounded-full bg-app-green" />
        </div>
        <span v-else text-16px text-app-active>${{ formatNumber(collateralUsd) }}</span>
      </div>
      <div flex items-center justify-between>
        <span text-14px text-app-inactive>Active loans</span>
        <div v-if="getActiveLoansCount === undefined" bg-app-greenBackground h-2px w-60px overflow-hidden rounded-full>
          <div class="loading-bar h-2px w-20px rounded-full bg-app-green" />
        </div>
        <span v-else text-16px text-app-active>{{ getActiveLoansCount }} </span>
      </div>
      <div v-if="getNextDefaultCountdown" v flex items-center justify-between>
        <span text-14px text-app-inactive>Next default:</span>
        <span flex items-center gap-10px text-16px text-app-active>
          {{ getNextDefaultCountdown }}
          <i i-pwn-open h-13px w-13px cursor-pointer />
        </span>
      </div>
    </div>
    <div v-if="activePage === 'lending' && getActiveLoansCount && getActiveLoansCount > 0" flex flex-col gap-25px p-16px pt-10px>
      <Button app-base-button h-50px :disabled="isClaiming" :loading="isClaiming" @click="handleClaim">
        Claim all
      </Button>
      <Button h-50px app-base-button-cancel :disabled="isStopping" :loading="isStopping" @click="handleStop">
        Stop supplying
      </Button>
    </div>
    <div v-if="activePage === 'borrowing' && getActiveLoansCount && getActiveLoansCount > 0" flex flex-col gap-25px p-16px pt-10px>
      <Button app-base-button h-50px :disabled="isRepaying" :loading="isRepaying" @click="handleRepay">
        Repay all
      </Button>
    </div>
  </div>
</template>

<style scoped>
.loading-bar {
  animation: loading 1s ease-in-out infinite;
}

@keyframes loading {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(250%);
  }
}
</style>
