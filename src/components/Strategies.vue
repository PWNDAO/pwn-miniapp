<script setup lang="ts">
import type { Strategy } from '~/types'

defineProps<{
  strategies: Strategy[]
  activeType: 'supply' | 'borrow'
}>()
</script>

<template>
  <div flex flex-col gap-26px pb-26px>
    <Strategy v-for="strategy in strategies" :key="strategy.id" :strategy="strategy" :active-type="activeType" />
  </div>
</template>

<style scoped></style>
