import type { UserModule } from '~/types'
import { WagmiPlugin } from '@wagmi/vue'
import { injected } from '@wagmi/vue/connectors'
import { http } from 'viem'
import { sepolia, worldchain } from 'viem/chains'
import { createConfig } from 'wagmi'

export const config = createConfig({
  chains: [sepolia, worldchain],
  connectors: [injected()],
  transports: {
    [sepolia.id]: http('https://eth-sepolia.public.blastapi.io'),
    [worldchain.id]: http('https://worldchain-mainnet.g.alchemy.com/public'),
  },
})

export const install: UserModule = ({ app }) => {
  app.use(WagmiPlugin, { config })
}
