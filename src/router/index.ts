import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import {
  sparkleOnEnabled,
  neverMidnightEnabled,
  nothingnessEnabled,
} from '@/generator/settingRegistry'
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
  ...(nothingnessEnabled
    ? [
        {
          path: '/nothingness/:category/about',
          meta: { setting: 'nothingness' },
          component: () => import('@/views/AboutView.vue'),
        },
        {
          path: '/nothingness/:category?',
          meta: { setting: 'nothingness' },
          component: () => import('@/views/GeneratorView.vue'),
        },
        {
          path: '/nothingness/existence',
          redirect: '/nothingness/life',
        },
        {
          path: '/nothingness/existence/about',
          redirect: '/nothingness/life/about',
        },
        {
          path: '/cyberpunk/:flavor(generic|shadowrun|cp77)?/prog-songs',
          redirect: '/nothingness/prog-songs',
        },
        {
          path: '/cyberpunk/:flavor(generic|shadowrun|cp77)/prog-songs/about',
          redirect: '/nothingness/prog-songs/about',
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
