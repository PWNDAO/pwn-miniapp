<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <header bg-app-black pt-50px>
    <div flex items-center justify-between px-24px>
      <i i-pwn-close h-14px w-14px cursor-pointer text-white @click="router.push('/')" />
      <div flex cursor-pointer items-center gap-12px @click="router.push('/')">
        <i i-pwn-logo h-20px w-20px />
        <span text-12px text-white>PWN</span>
      </div>
      <i i-pwn-menu h-18px w-18px cursor-pointer text-white />
    </div>
    <div mt-14px h-38px w-full rounded-t-20px bg-app-background />
  </header>
</template>

<style scoped></style>
