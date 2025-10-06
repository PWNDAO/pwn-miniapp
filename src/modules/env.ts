import type { UserModule } from '~/types'

export const install: UserModule = ({ isClient }) => {
  if (isClient) {
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line node/prefer-global/process
      window.process = window.process || {}
      // eslint-disable-next-line node/prefer-global/process
      window.process.env = window.process.env || {}
      // eslint-disable-next-line node/prefer-global/process
      window.process.env.VITE_PWN_API_URL = import.meta.env.VITE_PWN_API_URL
    }
  }
}
