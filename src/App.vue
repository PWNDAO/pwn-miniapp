<script setup lang="ts">
useHead({
  title: 'pwn-world-app',
  meta: [
    {
      name: 'description',
      content: 'Opinionated Vite Starter Template',
    },
  ],
  link: [
    {
      rel: 'icon',
      type: 'image/x-icon',
      href: '/favicon.ico',
    },
  ],
})

import('eruda').then(eruda => eruda.default.init())

const { connect } = useWalletStore()
onMounted(async () => {
  await connect()
})
</script>

<template>
  <RouterView />
</template>
