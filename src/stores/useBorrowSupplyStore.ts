import type { ProposalWithSignature, Strategy } from '@pwndao/v1-core'
import type { Asset, BorrowStep, SupplyStep } from '~/types'
import { defineStore } from 'pinia'

export const useBorrowSupplyStore = defineStore('borrowSupply', () => {
  const isLoading = ref(false)
  const error = ref<Error | null>(null)
  const txHash = ref<ProposalWithSignature[] | null>(null)
  const successfulCreateProposal = ref(false)
  const lastSelectedPage = ref<'supply' | 'borrow'>('borrow')
  const borrowStep = ref<BorrowStep>({
    borrow: {
      amount: 0,
      asset: undefined as unknown as Asset,
    },
    lock: {
      amount: 0,
      asset: undefined as unknown as Asset,
    },
  })

  const supplyStep = ref<SupplyStep>({
    amount: 0,
    asset: undefined as unknown as Asset,
  })

  function setSuccessfulCreateProposal(value: boolean) {
    successfulCreateProposal.value = value
  }

  async function createProposal(
    _makeProposal: (proposals: any) => Promise<any>,
    _strategy: Strategy,
    // user: UserWithNonceManager,
  ) {
    // isLoading.value = true
    // error.value = null
    // try {
    //   const { address } = storeToRefs(useWalletStore())
    //   let bigIntAmount = 0n
    //   if (lastSelectedPage.value === 'borrow') {
    //     const amount = borrowStep.value.borrow.amount.toString()
    //     bigIntAmount = parseUnits(amount, borrowStep.value.borrow.asset.decimals)
    //   }
    //   else {
    //     const amount = supplyStep.value.amount.toString()
    //     bigIntAmount = parseUnits(amount, supplyStep.value.asset.decimals)
    //   }
    //   // const proposalsToCreate = createElasticProposals(
    //   //   strategy,
    //   //   address.value as AddressString,
    //   //   bigIntAmount,
    //   //   config,
    //   // )
    //   // TEST CREATE ONLY ONE PROPOSAL
    //   // const elasticProposalService = new ElasticProposalService(config)
    //   // const elasticDeps = proposalsToCreate[0].deps as ElasticProposalDeps
    //   // const filledProposal = await createElasticProposal(
    //   //   proposalsToCreate[0].params,
    //   //   elasticDeps,
    //   //   user,
    //   // )
    //   // await elasticProposalService.signProposal(filledProposal)
    //   // return
    //   const res = await makeProposal(proposalsToCreate)
    //   txHash.value = res
    //   if (res.length > 0) {
    //     successfulCreateProposal.value = true
    //   }
    //   return res
    // }
    // catch (err) {
    //   useToastStore().error({
    //     name: 'Authentication failed',
    //     text: err?.toString() || 'Unknown error',
    //   })
    //   throw err
    // }
    // finally {
    //   isLoading.value = false
    // }
  }

  function resetSteps() {
    borrowStep.value = {
      borrow: {
        amount: 0,
        asset: undefined as unknown as Asset,
      },
      lock: {
        amount: 0,
        asset: undefined as unknown as Asset,
      },
    }
    supplyStep.value = {
      amount: 0,
      asset: undefined as unknown as Asset,
    }
  }

  function resetStates() {
    isLoading.value = false
    error.value = null
  }

  function setBorrowAsset(asset: Asset) {
    borrowStep.value.borrow.asset = asset
  }

  function setSupplyAsset(asset: Asset) {
    supplyStep.value.asset = asset
  }

  function setLockAsset(asset: Asset) {
    borrowStep.value.lock.asset = asset
  }

  function setLastSelectedPage(page: 'supply' | 'borrow') {
    lastSelectedPage.value = page
  }

  return {
    isLoading,
    error,
    txHash,
    successfulCreateProposal,
    borrowStep,
    supplyStep,
    setSuccessfulCreateProposal,
    createProposal,
    resetStates,
    setBorrowAsset,
    setSupplyAsset,
    setLockAsset,
    lastSelectedPage,
    setLastSelectedPage,
    resetSteps,
  }
})
