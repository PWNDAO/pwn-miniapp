import type { WalletStats } from '@pwndao/api-sdk'
import type { AddressString } from '@pwndao/sdk-core'
import type { UserAsset } from '~/types'
import { fetchUserErc20s, web3authUserProfileStatsRetrieve } from '@pwndao/api-sdk'
import { SupportedChain } from '@pwndao/sdk-core'
import { defineStore } from 'pinia'
import { formatUnits } from 'viem'
import { useWorldID } from '~/composables/useWorldID'
// import { ElasticProposalService } from '~/modules/elastic-proposal'
// import { useToastStore } from '~/stores/useToastStore'

export const useWalletStore = defineStore('wallet', () => {
  // const address = ref<AddressString | undefined>('0xa7d2acaaee1a46b71657b0c2019e16cbdb2f0413')
  // 0xB82ed98f85bA3d05ed24c4aD1864f40C80eb5299
  // 0x5f6Cb062Bf7C915460d5d01F5b9dafC649F54155
  const address = ref<AddressString | string | undefined>('0x5f6Cb062Bf7C915460d5d01F5b9dafC649F54155')
  const isMinikitAvailable = ref(false)
  const chainId = ref(SupportedChain.World)
  const walletStats = ref<WalletStats>({} as WalletStats)
  const userAssets = ref<UserAsset[]>([])
  const worldIDConnected = ref(false)

  const shortenAddress = computed(() => {
    if (!address.value)
      return ''
    return `${address.value.slice(0, 6)}...${address.value.slice(-4)}`
  })

  const isConnected = computed(() => !!address.value)

  function getAssetBalance(tokenAddress: string) {
    const asset = userAssets.value.find(asset => asset.contract.address === tokenAddress)
    if (!asset || !asset.balance)
      return 0.00
    return Number.parseFloat(formatUnits(BigInt(asset.balance), asset.contract.decimals ?? 18))
  }

  function getAsset(tokenAddress: string) {
    const asset = userAssets.value.find(asset => asset.contract.address === tokenAddress)
    if (!asset)
      return null
    return asset
  }

  async function fetchUserAssets() {
    try {
      const response = await fetchUserErc20s(chainId.value.toString(), address.value as string)
      userAssets.value = response
    }
    catch (err) {
      console.error('Failed to fetch user assets:', err)
    }
  }

  async function fetchUserProfile() {
    try {
      if (!address.value)
        return
      const data: WalletStats = await web3authUserProfileStatsRetrieve(address.value)
      walletStats.value = data
    }
    catch (error) {
      console.error(error)
    }
  }

  async function connect() {
    try {
      const payload = await useWorldID().connect()
      if (payload.address) {
        address.value = payload.address as AddressString
        worldIDConnected.value = true
      }
      else {
        // address.value = '0x5f6Cb062Bf7C915460d5d01F5b9dafC649F54155'
        worldIDConnected.value = false
        // chainId.value = SupportedChain.Sepolia
      }
    }
    catch (err) {
      // address.value = '0x5f6Cb062Bf7C915460d5d01F5b9dafC649F54155'
      fetchUserAssets()
      fetchUserProfile()
      worldIDConnected.value = false
      // chainId.value = SupportedChain.Sepolia
      console.error('Authentication failed:', err)
      // useToastStore().error({
      //   name: 'Authentication failed',
      //   text: err?.toString() || 'Unknown error',
      // })
    }
  }

  function disconnect() {
    address.value = undefined
  }

  watch(address, () => {
    if (address.value) {
      fetchUserAssets()
      fetchUserProfile()
    }
  })

  return {
    address,
    worldIDConnected,
    isMinikitAvailable,
    chainId,
    shortenAddress,
    isConnected,
    walletStats,
    connect,
    disconnect,
    fetchUserAssets,
    userAssets,
    getAssetBalance,
    getAsset,
  }
})
