<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useToast } from 'primevue/usetoast'
import { watch } from 'vue'
import { useToastStore } from '~/stores/useToastStore'

const toast = useToast()
const { visible, toast: toastData } = storeToRefs(useToastStore())

watch(() => visible.value, (visible) => {
  if (visible) {
    toast.add({
      severity: 'contrast',
      group: 'headless',
    })
  }
  else {
    toast.removeGroup('headless')
  }
})

const title = computed(() => {
  if (toastData.value.name) {
    return `${toastData.value.action === 'borrow' ? 'Borrowing' : 'Supplying'} from ${toastData.value.name}`
  }
  return toastData.value.title
})
</script>

<template>
  <div>
    <Toast
      z-2
      position="top-center"
      group="headless"
      :style="{ width: '95%', top: '120px' }"
      @close="visible = false"
    >
      <template #container="{ closeCallback }">
        <div relative z-2 border-1px border-app-border border-solid bg-app-background px-10px py-3px>
          <div flex items-center justify-between>
            <div flex items-center gap-18px pb-10px>
              <span mt-10px text-16px text-app-active>{{ title }}</span>
            </div>
            <i i-pwn-close ml-auto h-18px w-18px cursor-pointer @click="closeCallback" />
          </div>
          <div mb-10px h-1px w-full bg-app-border />
          <div>
            <div flex flex-col gap-8px>
              <div v-if="toastData.type === 'verify'" flex items-center gap-8px>
                <i i-pwn-pending h-14px w-14px animate-spin />
                <span text-14px text-app-inactive>{{ toastData.text }}</span>
              </div>
              <div v-if="toastData.type === 'approve'" flex items-center gap-8px>
                <i class="popup" i-pwn-check h-14px w-14px />
                <span text-14px text-app-inactive>{{ toastData.text }}</span>
              </div>
              <div v-if="toastData.type === 'error'" flex items-center gap-8px>
                <i class="popup" i-pwn-danger h-14px w-20px />
                <span text-14px text-app-inactive>{{ toastData.text }}</span>
              </div>
            </div>
            <div mt-35px flex items-center justify-between pb-5px>
              <span v-if="toastData.date" text-12px text-app-inactive>{{ toastData.date }}</span>
              <span v-else text-12px text-app-inactive>{{ new Date().toLocaleString() }}</span>
              <div v-if="toastData.world" flex items-center gap-4px>
                <i i-pwn-worldWhite h-14px w-14px />
                <span text-14px text-app-active>{{ toastData.world }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </Toast>
    <div v-if="visible" position-fixed left-0 top-0 z-1 h-full w-full bg-app-black opacity-50 />
  </div>
</template>

<style scoped>
.popup {
  animation: popup 0.3s ease-out;
}

@keyframes popup {
  0% {
    transform: scale(0);
    opacity: 0;
  }

  50% {
    transform: scale(1.1);
    opacity: 1;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
