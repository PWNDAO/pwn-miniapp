<script setup lang="ts">
import { useStrategy } from '@pwndao/v1-sdk-vue'

const { id } = useRoute('/strategy/[id]').params
const { error, isLoading } = useStrategy(id)
</script>

<template>
  <div>
    <div v-if="isLoading">
      <p>loading...</p>
    </div>
    <div v-else-if="error">
      <p>error</p>
    </div>
    <div v-else>
      <RouterView />
    </div>
  </div>
</template>
