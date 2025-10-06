<script setup lang="ts">
import type { Asset } from '~/types'

const props = defineProps<{
  asset: Asset
  isBorrow?: boolean
}>()
</script>

<template>
  <div flex items-center justify-between py-8px>
    <div flex items-center gap-4px>
      <div relative mr-2px flex items-center justify-center>
        <img :src="props.asset.icon" h-16px w-16px>
      </div>
      <span text-14px text-app-active>{{ props.asset.name }}</span>
      <span text-14px text-app-inactive>{{ props.asset.symbol }}</span>
      <i i-pwn-check h-10px w-10px class="ml-auto" />
      <!-- <i v-if="!props.isBorrow" i-tokens-eye h-10px w-10px class="ml-auto" /> -->
    </div>
    <!-- <div v-if="!props.isBorrow" text-12px text-app-active>
      {{ formatNumber(props.asset.amount) }}
    </div> -->
  </div>
</template>

<style scoped>

</style>
