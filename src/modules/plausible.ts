// import type { UserModule } from '~/types'
// import PlausibleTracker from 'plausible-tracker'

// export const install: UserModule = ({ isClient, app, router }) => {
//   if (isClient) {
//     const plausible = PlausibleTracker({
//       domain: '5492-193-165-96-4.ngrok-free.app',
//     })

//     app.provide('plausible', plausible)
//     app.config.globalProperties.$plausible = plausible

//     router.afterEach((to) => {
//       plausible.trackPageview({
//         url: to.fullPath,
//       })
//     })
//   }
// }
