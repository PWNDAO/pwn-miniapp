import { useStrategy } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useBorrowSupplyStore } from '~/stores/useBorrowSupplyStore'
import { useToastStore } from '~/stores/useToastStore'
import { useWalletStore } from '~/stores/useWalletStore'

export function useErrors(type: 'borrow' | 'supply', strategyId: string) {
  const { resetStates, setSuccessfulCreateProposal } = useBorrowSupplyStore()
  const { borrowStep, supplyStep, isLoading, successfulCreateProposal, error } = storeToRefs(useBorrowSupplyStore())
  const { error: errorToast, verify, approve, hide } = useToastStore()
  const router = useRouter()
  const { address } = storeToRefs(useWalletStore())
  const { data: strategy } = useStrategy(strategyId)

  async function checkBorrowStep() {
    if (!address) {
      errorToast({
        action: 'borrow',
        name: strategy.value?.name,
        text: 'Wallet not connected',
      })
      hide()
      resetStates()
      return false
    }
    // if (!userWithNonces) {
    //   toastStore.error({
    //     action: 'borrow',
    //     name: strategiesStore.strategy.name,
    //     text: 'User authentication required',
    //   })
    //   toastStore.hide()
    //   borrowSupplyStore.resetStates()
    //   return false
    // }
    if (borrowStep.value.borrow.amount === 0) {
      errorToast({
        action: 'borrow',
        name: strategy.value?.name,
        text: 'Borrow amount cannot be 0',
      })
      resetStates()
      return false
    }
    if (borrowStep.value.lock.amount === 0) {
      errorToast({
        action: 'borrow',
        name: strategy.value?.name,
        text: 'Lock amount cannot be 0',
      })
      hide()
      resetStates()
      return false
    }
    return true
  }

  async function checkSupplyStep() {
    if (!address) {
      errorToast({
        action: 'supply',
        name: strategy.value?.name,
        text: 'Wallet not connected',
      })
      hide()
      resetStates()
      return false
    }
    // if (!worldIDConnected.value) {
    //   errorToast({
    //     action: 'supply',
    //     name: strategy.value?.name,
    //     text: 'World ID not connected',
    //   })
    //   hide()
    //   resetStates()
    //   return false
    // }
    // if (!userWithNonces) {
    //   toastStore.error({
    //     action: 'supply',
    //     name: strategiesStore.strategy.name,
    //     text: 'User authentication required',
    //   })
    //   toastStore.hide()
    //   borrowSupplyStore.resetStates()
    //   return false
    // }
    if (supplyStep.value.amount === 0) {
      errorToast({
        action: 'supply',
        name: strategy.value?.name,
        text: 'Amount cannot be 0',
      })
      hide()
      resetStates()
      return false
    }
    return true
  }

  function setupToastWatchers() {
    watch(() => isLoading.value, (loading) => {
      if (loading) {
        verify({
          action: type,
          name: strategy.value?.name,
          text: 'Creating proposals...',
        })
      }
    }, { immediate: true })

    watch(() => successfulCreateProposal.value, (success) => {
      if (success) {
        setTimeout(() => {
          approve({
            action: type,
            name: strategy.value?.name,
            text: 'Proposals created successfully!',
          })
          hide()
          resetStates()
          setSuccessfulCreateProposal(false)
          router.push(`/strategy/${strategyId}/${type}`)
        }, 1000)
      }
    }, { immediate: true })

    watch(() => error.value, (error) => {
      if (error) {
        errorToast({
          action: type,
          name: strategy.value?.name,
          text: `Error: ${error}`,
        })
        hide()
        resetStates()
      }
    })
  }

  return {
    checkBorrowStep,
    checkSupplyStep,
    setupToastWatchers,
  }
}
