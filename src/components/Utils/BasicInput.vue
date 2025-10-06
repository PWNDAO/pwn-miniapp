<script setup lang="ts">
import type { Asset } from '~/types'

const props = defineProps<{
  modelValue: number
  asset: Asset
  subValue: string
  isMax: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'max'): void
  (e: 'changeAsset'): void
}>()
const inputRef = ref<HTMLInputElement>()
const inputValue = ref<number>(props.modelValue || 0)

watch(() => props.modelValue, (newValue) => {
  inputValue.value = newValue || 0
})

onMounted(() => {
  inputValue.value = props.modelValue || 0
})

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  const newValue = Number.parseFloat(target.value)
  if (!Number.isNaN(newValue)) {
    inputValue.value = newValue
    emit('update:modelValue', newValue)
  }
  else {
    inputValue.value = 0
    emit('update:modelValue', 0)
  }
}
</script>

<template>
  <div bg-app-inputBackground border-app-inputBorder flex items-center justify-between border-1px border-solid p-16px @click="inputRef?.focus()">
    <div w-max-180px flex flex-col gap-2px>
      <input
        ref="inputRef"
        :value="inputValue"
        w-full
        border-none
        bg-transparent
        text-16px
        text-app-active
        outline-none
        type="text"
        @input="onInput"
      >
      <div text-app-inputGray text-12px>
        {{ subValue }}
      </div>
    </div>
    <div flex items-center gap-10px>
      <div flex items-center gap-4px @click="emit('changeAsset')">
        <img :src="props.asset.icon" h-20px w-20px>
        <span text-16px text-app-active>{{ props.asset.symbol }}</span>
      </div>
      <Button v-if="props.isMax" app-base-button h-24px w-38px border-none text-12px @click="emit('max')">
        Max
      </Button>
    </div>
  </div>
</template>

<style lang="scss" scoped>

</style>
