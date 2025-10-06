<script setup lang="ts">
defineProps<{
  isLenderYou: boolean
  isBorrowerYou: boolean
  deadline: string
  owed: string
}>()

const emit = defineEmits<{
  (e: 'repay'): void
  (e: 'claim'): void
}>()
const isRepaying = ref(false)
const isClaiming = ref(false)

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
</script>

<template>
  <div border-1px border-app-border border-solid>
    <div border-b-1px border-app-border border-b-solid p-6px text-14px text-app-active screener>
      Status
    </div>
    <div flex flex-col gap-16px p-16px>
      <div flex justify-between>
        <span text-14px text-app-inactive>Owed now:</span>
        <span text-16px text-app-active>${{ owed }}</span>
      </div>
      <div flex justify-between>
        <span text-14px text-app-inactive>Deadline:</span>
        <span flex items-center gap-10px text-16px text-app-active>
          {{ deadline }}
        </span>
      </div>
    </div>
    <div flex flex-col gap-10px p-16px pt-10px>
      <Button v-if="isBorrowerYou" app-base-button h-43px :disabled="isRepaying" :loading="isRepaying" @click="handleRepay">
        Repay now
      </Button>
      <Button v-if="isLenderYou" app-base-button h-43px :disabled="isClaiming" :loading="isClaiming" @click="handleClaim">
        Claim
      </Button>
    </div>
  </div>
</template>

<style scoped></style>
