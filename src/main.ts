import type { UserModule } from './types'
import { setupLayouts } from 'virtual:generated-layouts'
import { ViteSSG } from 'vite-ssg'
import { routes } from 'vue-router/auto-routes'
import App from './App.vue'

import './styles/main.css'
import 'uno.css'

// https://github.com/antfu/vite-ssg
export const createApp = ViteSSG(
  App,
  {
    routes: setupLayouts(routes),
    scrollBehavior: (to, from, savedPosition) => {
      if (savedPosition)
        return savedPosition
      return to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }
    },
    base: import.meta.env.BASE_URL,
  },
  (ctx) => {
    // install all modules under `modules/`
    for (const module of Object.values(import.meta.glob<{ install: UserModule }>('./modules/*.ts', { eager: true }))) {
      module.install?.(ctx)
    }
    // ctx.app.use(Previewer)
  },
)
