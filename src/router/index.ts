import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { sparkleOnEnabled, neverMidnightEnabled } from '@/generator/settingRegistry'
import { settingFromRoute } from '@/generator/settings'
import { loadTheme } from '@/styles/themes'

export const routes: RouteRecordRaw[] = [
  { path: '/', component: () => import('@/views/GeneratorView.vue') },
  {
    path: '/chars/mothership',
    meta: { setting: 'mothership', characterSheet: true },
    component: () => import('@/views/MothershipCharacterView.vue'),
  },
  {
    path: '/mothership/:category/about',
    meta: { setting: 'mothership' },
    component: () => import('@/views/AboutView.vue'),
  },
  {
    path: '/mothership/:category?',
    meta: { setting: 'mothership' },
    component: () => import('@/views/GeneratorView.vue'),
  },
  ...(neverMidnightEnabled
    ? [
        {
          path: '/chars/never-midnight',
          meta: { setting: 'never-midnight', characterSheet: true },
          component: () => import('@/views/NeverMidnightCharacterView.vue'),
        },
        {
          path: '/never-midnight/:category/about',
          meta: { setting: 'never-midnight' },
          component: () => import('@/views/AboutView.vue'),
        },
        {
          path: '/never-midnight/:category?',
          meta: { setting: 'never-midnight' },
          component: () => import('@/views/GeneratorView.vue'),
        },
      ]
    : []),
  ...(sparkleOnEnabled
    ? [
        {
          path: '/sparkle-on/:category/about',
          meta: { setting: 'sparkle-on' },
          component: () => import('@/views/AboutView.vue'),
        },
        {
          path: '/sparkle-on/:category?',
          meta: { setting: 'sparkle-on' },
          component: () => import('@/views/GeneratorView.vue'),
        },
      ]
    : []),
  { path: '/about', component: () => import('@/views/AboutView.vue') },
  {
    path: '/chars/cbrpnk',
    meta: { setting: 'cyberpunk', flavor: 'cyberpunk', characterSheet: true },
    component: () => import('@/views/CharacterView.vue'),
  },
  {
    path: '/cyberpunk/:flavor(generic|shadowrun|cp77)/:category/about',
    meta: { setting: 'cyberpunk' },
    component: () => import('@/views/AboutView.vue'),
  },
  {
    path: '/cyberpunk/:flavor(generic|shadowrun|cp77)?/:category?',
    meta: { setting: 'cyberpunk' },
    component: () => import('@/views/GeneratorView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeResolve(async (to, from) => {
  const theme = settingFromRoute(to).theme
  if (theme !== settingFromRoute(from).theme) await loadTheme(theme)
})

export default router
