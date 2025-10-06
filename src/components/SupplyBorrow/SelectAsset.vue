<script setup lang="ts">
import type { Asset } from '~/types'

const props = defineProps<{
  title: string
  steps: {
    currentStep: number
    totalSteps: number
  }
  assets: Asset[]
  isBorrow?: boolean
}>()
const emit = defineEmits<{
  (e: 'back'): void
  (e: 'selectAsset', asset: Asset): void
}>()
</script>

<template>
  <div px-20px>
    <div text-16x border-b-1px border-app-border border-b-solid pb-12px text-center text-app-active font-400 screener>
      {{ props.title }}
    </div>
    <div mt-12px>
      <div flex items-center justify-between>
        <span text-14px text-app-inactive>Step {{ props.steps.currentStep }} of {{ props.steps.totalSteps }}</span>
        <i i-pwn-close h-18px w-18px cursor-pointer class="ml-auto" @click="emit('back')" />
      </div>
      <div border-b-1px border-app-border border-b-solid pb-8px pt-10px text-18px text-app-active font-400 screener>
        {{ props.isBorrow ? 'Select Asset to Borrow' : 'Select Your Lent Asset' }}
      </div>
      <div>
        <div flex items-center justify-between border-b-1px border-app-border border-b-dashed pb-8px pt-12px>
          <span text-14px text-app-inactive font-400 screener>Assets</span>
          <span v-if="!props.isBorrow" text-14px text-app-inactive font-400 screener>You own</span>
        </div>
        <div app-b-border-with-last-child>
          <AssetItem
            v-for="asset in props.assets"
            :key="asset.name"
            :asset="asset"
            :is-borrow="props.isBorrow"
            cursor-pointer
            @click="emit('selectAsset', asset)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
