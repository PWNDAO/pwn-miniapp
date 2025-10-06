import type { Toast } from '~/types'
import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', () => {
  const visible = ref(false)
  const toast = ref<Toast>({} as Toast)

  function error(toast_: Toast) {
    toast.value = toast_
    toast.value.type = 'error'
    visible.value = true
  }

  function verify(toast_: Toast) {
    toast.value = toast_
    toast.value.type = 'verify'
    visible.value = true
  }

  function approve(toast_: Toast) {
    toast.value = toast_
    toast.value.type = 'approve'
    visible.value = true
  }

  function show(toast_: Toast) {
    toast.value = toast_
    visible.value = true
  }

  function hide(time = 3000) {
    setTimeout(() => {
      toast.value = {} as Toast
      visible.value = false
    }, time)
  }

  return {
    visible,
    toast,
    error,
    verify,
    approve,
    show,
    hide,
  }
})
