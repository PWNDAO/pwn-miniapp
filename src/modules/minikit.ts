import type { UserModule } from '~/types'
import { MiniKit } from '@worldcoin/minikit-js'

export const install: UserModule = ({ isClient }) => {
  if (isClient) {
    MiniKit.install(import.meta.env.VITE_WORLD_APP_ID)
  }
}
