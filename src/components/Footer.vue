<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()

const isActive = computed(() => (path: string) => {
  return route.path === router.resolve(path).path
})
</script>

<template>
  <div pos-fixed bottom-0 left-0 right-0 h-64px border-t-1px border-app-border border-t-solid bg-app-background>
    <div h-full flex items-center justify-between>
      <div
        h-full flex flex-1 cursor-pointer items-center justify-center gap-8px
        :class="isActive('/') ? 'text-app-active' : 'text-app-inactive'"
        @click="router.push('/')"
      >
        <i i-pwn-home h-20px w-20px />
        <span mt-5px text-14px screener>Home</span>
      </div>
      <div
        h-full flex flex-1 cursor-pointer items-center justify-center gap-8px
        :class="isActive('/loans') ? 'text-app-active' : 'text-app-inactive'"
        @click="router.push('/loans')"
      >
        <i i-pwn-dashboard h-20px w-20px />
        <span text-14px screener>My Loans</span>
      </div>
    </div>
  </div>
</template>
