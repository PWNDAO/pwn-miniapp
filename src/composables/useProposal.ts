import type { AddressString } from '@pwndao/sdk-core'
import type { Strategy } from '@pwndao/v1-core'
import { useMakeProposals, useUserNonces } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useBorrowSupplyStore } from '~/stores/useBorrowSupplyStore'
import { useWalletStore } from '~/stores/useWalletStore'

export function useProposal(strategy: Strategy) {
  const { createProposal } = useBorrowSupplyStore()
  const { address } = storeToRefs(useWalletStore())
  const errorMessage = ref<string | null>(null)

  const { chainId } = storeToRefs(useWalletStore())
  const { data: user } = useUserNonces(address.value as AddressString, [chainId.value])
  const { mutateAsync: makeProposal } = useMakeProposals(user)

  async function makeProposalCall() {
    try {
      await createProposal(
        makeProposal,
        strategy,
        // user.value as UserWithNonceManager,
      )
    }
    catch (err) {
      errorMessage.value
        = err instanceof Error ? err.message : 'An unknown error occurred'
      console.error('Error...', errorMessage.value)
    }
  }

  return {
    makeProposalCall,
    errorMessage,
  }
}
