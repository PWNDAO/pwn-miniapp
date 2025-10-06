<script setup lang="ts">
defineProps<{
  apr: number
  ltv: number
  maturity: string
}>()
</script>

<template>
  <div border-1px border-app-border border-solid>
    <div border-b-1px border-app-border border-b-solid p-6px text-14px text-app-active screener>
      Status
    </div>
    <div flex flex-col gap-16px p-16px>
      <div flex justify-between>
        <span text-14px text-app-inactive>APR:</span>
        <span text-16px text-app-active>{{ apr }}%</span>
      </div>
      <div flex justify-between>
        <span text-14px text-app-inactive>LTV:</span>
        <span text-16px text-app-active>{{ ltv }}%</span>
      </div>
      <div flex justify-between>
        <span text-14px text-app-inactive>Maturity:</span>
        <span flex items-center gap-10px text-16px text-app-active>
          {{ maturity }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
