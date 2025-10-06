import type { UserModule } from '~/types'
import Aura from '@primeuix/themes/aura'
import Button from 'primevue/button'
import PrimeVue from 'primevue/config'
import DataTable from 'primevue/datatable'
import Toast from 'primevue/toast'
import ToastService from 'primevue/toastservice'

export const install: UserModule = ({ app }) => {
  app.use(PrimeVue, {
    theme: {
      preset: Aura,
      options: {
        darkModeSelector: 'light',
        cssLayer: {
          name: 'primevue',
          order: 'app-styles, primevue, another-css-library',
        },
      },
    },
    unstyled: false,
  })
  app.component('DataTable', DataTable)
  app.component('Toast', Toast)
  app.component('Button', Button)
  app.use(ToastService)
}
