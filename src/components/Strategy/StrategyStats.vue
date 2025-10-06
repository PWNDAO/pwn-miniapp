<script setup lang="ts">
import type { Strategy } from '@pwndao/v1-core'

const props = defineProps<{
  strategy: Strategy
  totalVolume?: string
  availableCredit?: string
}>()
</script>

<template>
  <div border-1px border-app-border border-solid>
    <div border-b-1px border-app-border border-b-solid p-6px text-14px text-app-active screener>
      Stats
    </div>
    <div flex flex-col gap-16px p-16px>
      <div flex justify-between>
        <span text-14px text-app-inactive>Total Volume</span>
        <span text-16px text-app-active>
          {{ props.totalVolume }}
        </span>
      </div>
      <div flex justify-between>
        <span text-14px text-app-inactive>Available Credit</span>
        <span text-16px text-app-active>
          {{ props.availableCredit }}
        </span>
      </div>
    </div>
  </div>
</template>
