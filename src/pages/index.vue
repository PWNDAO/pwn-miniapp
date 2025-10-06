<script setup lang="ts">
import { useStrategies } from '@pwndao/v1-sdk-vue'
import { storeToRefs } from 'pinia'

const { chainId } = storeToRefs(useWalletStore())

const { data: strategies, error, isLoading } = useStrategies(chainId.value)

const { setLastSelectedPage } = useBorrowSupplyStore()
const { lastSelectedPage } = storeToRefs(useBorrowSupplyStore())
// const { connect } = useConnect()
// const { verify } = useWorldID()

// async function makeProposalTesting() {
//   connect({ connector: injected(), chainId: 480 })
//   const proposal = new WorldStableProductProposal({
//     feedIntermediaryDenominations: [],
//     feedInvertFlags: [],
//     loanToValue: BigInt('6000'),
//     interestAPR: 0n,
//     duration: 604800n,
//     liquidationLoanToValue: BigInt('9500'),
//     minCreditAmount: 0n,
//     collateralId: 0n,
//     collateralAddress: '0x2cFc85d8E48F8EAB294be644d9E25C3030863003',
//     availableCreditLimit: BigInt('1000000000000000000000'),
//     utilizedCreditId: ZERO_FINGERPRINT,
//     expiration: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
//     allowedAcceptor: ZERO_ADDRESS,
//     proposer: '0x32e86cD600fEFCd7B4940CB1a266eF848467D216',
//     isOffer: true,
//     refinancingLoanId: 0n,
//     nonceSpace: 0n,
//     collateralCategory: 0,
//     creditAddress: '0x79A02482A880bCE3F13e09Da970dC34db4CD24d1',
//     proposerSpecHash: ZERO_FINGERPRINT,
//     nonce: 0n,
//     loanContract: '0xfFF4072A5d0A1eA49A1E83c5f4519bc47979C3B5',
//     chainId: 480,
//     checkCollateralStateFingerprint: false,
//     collateralStateFingerprint: ZERO_FINGERPRINT,
//     durationOrDate: 604800,
//     fixedInterestAmount: 0n,
//     accruingInterestAPR: 0,
//     sourceOfFunds: ZERO_ADDRESS,
//     relatedStrategyId: '51',
//   }, 480)

// const contract = new WorldStableProductContract(config)
// const verified = await verify()
// console.log(verified)

// proposal = Object.assign(proposal, {
//   signature: '0x4c32d04cb0f56f133bbe45e27ed725582b67c00e745368ec0390c58bb57cbb3f5f552fcec9b26db0f661813b782c930701f1e1893b34d0723e00a8962cd1b8ee1c',
//   hash: '0xac2cc8a734f3d36b7566748813f2e8b4c698506bb7415c58194ff2f013903c5e',
//   isOnChain: false,
// })
//   const signedProposal = await contract.signProposalWithWagmi(proposal)
//   const response = await API.post.persistProposal(signedProposal)
// }
</script>

<template>
  <div mx-20px>
    <div text-20px text-app-active font-400 screener>
      Welcome to
      <span text-app-green>PWN</span>
    </div>
    <div mt-4px flex items-center gap-4px text-13px text-app-inactive>
      Borrow and lend using curated strategies
    </div>
  </div>
  <div v-if="isLoading" loading-state>
    Loading strategies...
  </div>
  <div v-else-if="error" loading-state>
    {{ error }}
  </div>
  <!-- <Button
    app-base-button
    @click="makeProposalTesting"
  >
    Make Proposal Testing
  </Button> -->
  <div v-if="strategies && strategies.length" class="pt-10px">
    <!-- full-height wrapper (minus your 300px offset) -->
    <div class="flex flex-col" :style="{ height: 'calc(100vh - 120px)' }">
      <!-- non-scrolling header -->
      <div
        class="z-10 w-full flex justify-between border border-app-border border-b-solid bg-app-background px-20px"
      >
        <div
          :class="lastSelectedPage === 'borrow' ? 'home-tab-active' : 'home-tab'"
          @click="() => setLastSelectedPage('borrow')"
        >
          <span class="text-16px text-app-green font-400">Borrow</span>
        </div>
        <div
          :class="lastSelectedPage === 'supply' ? 'home-tab-active' : 'home-tab'"
          @click="() => setLastSelectedPage('supply')"
        >
          <span class="text-16px text-app-green font-400">Earn</span>
        </div>
      </div>

      <!-- scrollable strategies area -->
      <div class="flex-1 overflow-y-auto px-20px pb-40px pt-25px">
        <Strategies :strategies="strategies" :active-type="lastSelectedPage" />
      </div>
    </div>
  </div>
</template>
