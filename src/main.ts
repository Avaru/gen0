import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './styles/themes/cyberpunk.css'
import './styles/themes/mothership.css'
import { neverMidnightEnabled, sparkleOnEnabled } from './generator/settingRegistry'

import './styles/base.css'
import './styles/character-print.css'
import './styles/mothership-print.css'

const app = createApp(App).use(createPinia()).use(router)

Promise.all([
  router.isReady(),
  neverMidnightEnabled ? import('./styles/themes/never-midnight.css') : undefined,
  sparkleOnEnabled ? import('./styles/themes/sparkle-on.css') : undefined,
]).then(() => app.mount('#app'))
