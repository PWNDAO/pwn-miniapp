import type { MiniAppVerifyActionSuccessPayload, MiniAppWalletAuthSuccessPayload, VerifyCommandInput } from '@worldcoin/minikit-js'
import { MiniKit, VerificationLevel } from '@worldcoin/minikit-js'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useToastStore } from '~/stores/useToastStore'
import { useWalletStore } from '~/stores/useWalletStore'

export function useWorldID() {
  const { address } = storeToRefs(useWalletStore())
  const { approve } = useToastStore()

  const isInstalled = ref(MiniKit.isInstalled())
  const isVerified = ref(false)

  async function ensureInstalled(): Promise<boolean> {
    if (!MiniKit.isInstalled()) {
      MiniKit.install(import.meta.env.VITE_WORLD_APP_ID)
      isInstalled.value = MiniKit.isInstalled()
      if (!isInstalled.value) {
        // error({
        //   name: 'WorldID',
        //   text: 'WorldID is not installed',
        // })
      }
    }
    return isInstalled.value
  }

  async function connect(): Promise<MiniAppWalletAuthSuccessPayload> {
    const installed = await ensureInstalled()
    if (!installed) {
      throw new Error('WorldID is not installed')
    }

    const nonce = `0x${Math.random().toString(16).slice(2, 10)}`
    const { finalPayload } = await MiniKit.commandsAsync.walletAuth({ nonce })

    if (finalPayload.status !== 'success') {
      throw new Error('WorldID connection failed')
    }

    approve({ name: 'WorldID', text: 'Connected successfully!' })
    return finalPayload as MiniAppWalletAuthSuccessPayload
  }

  async function verify(): Promise<MiniAppVerifyActionSuccessPayload> {
    const installed = await ensureInstalled()
    if (!installed)
      throw new Error('WorldID is not installed')

    const payload: VerifyCommandInput = {
      action: 'verify-humanness',
      verification_level: VerificationLevel.Device,
      signal: address.value,
    }

    const { finalPayload } = await MiniKit.commandsAsync.verify(payload)
    if (finalPayload.status !== 'success') {
      throw new Error('WorldID verification failed')
    }

    isVerified.value = true
    approve({ name: 'WorldID', text: 'Verification successful!' })
    return finalPayload as MiniAppVerifyActionSuccessPayload
  }

  return {
    isInstalled,
    isVerified,
    connect,
    verify,
  }
}
