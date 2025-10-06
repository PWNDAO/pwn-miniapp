<script setup lang="ts">
const props = defineProps<{
  title: string
  steps: {
    currentStep: number
    totalSteps: number
  }
}>()
const emit = defineEmits<{
  (e: 'back'): void
  (e: 'approveToken'): void
  (e: 'verifySuccess'): void
}>()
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
        Verify WorldID
      </div>
      <div mt-50px flex items-center justify-center>
        <!-- <AnimationWorldID /> -->
        <i i-pwn-worldID h-84px w-84px />
      </div>
      <!-- <textarea v-if="proof" h-80 w-80 whitespace-pre-wrap text-black :value="JSON.stringify(proof, null, 2)" /> -->
    </div>
  </div>
</template>

<style scoped>

</style>
