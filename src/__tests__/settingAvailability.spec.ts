// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => vi.resetModules())

describe('Never Midnight build flag', () => {
  it.each([false, true])(
    'registers the setting and its routes only when the flag is true (%s)',
    async (value) => {
      vi.stubGlobal('__NEVER_MIDNIGHT__', value)
      vi.resetModules()
      const { settings, getSetting } = await import('@/generator/settingRegistry')
      const { routes } = await import('@/router')
      const enabled = value
      expect(settings.some((setting) => setting.id === 'never-midnight')).toBe(enabled)
      expect(getSetting('never-midnight').id).toBe(enabled ? 'never-midnight' : 'cyberpunk')
      expect(routes.filter((route) => route.path.startsWith('/never-midnight'))).toHaveLength(
        enabled ? 2 : 0,
      )
    },
  )
})

describe('Sparkle On build flag', () => {
  it.each([false, true])(
    'registers Sparkle On only when the flag is true (%s)',
    async (enabled) => {
      vi.stubGlobal('__SPARKLE_ON__', enabled)
      vi.resetModules()
      const { settings } = await import('@/generator/settingRegistry')
      const { availableCategories } = await import('@/generator/categories')
      const { routes } = await import('@/router')

      expect(settings.some((setting) => setting.id === 'sparkle-on')).toBe(enabled)
      expect(routes.filter((route) => route.path.startsWith('/sparkle-on'))).toHaveLength(
        enabled ? 2 : 0,
      )
      const generic = availableCategories().map(({ id }) => id)
      const sparkleOn = availableCategories({ setting: 'sparkle-on' })
      expect(sparkleOn.map(({ id }) => id)).toEqual(
        enabled ? ['fashion-items', 'designers', 'mixed'] : generic,
      )
      expect(sparkleOn.find(({ id }) => id === 'mixed')).toMatchObject(
        enabled
          ? { label: 'Names', group: 'People' }
          : { label: 'Mixed', group: 'Names by nationality' },
      )
      expect(generic).not.toContain('fashion-items')
    },
  )
})

describe('Nothingness build flag', () => {
  it.each([false, true])(
    'registers Nothingness only when the flag is true (%s)',
    async (enabled) => {
      vi.stubGlobal('__NOTHINGNESS__', enabled)
      vi.resetModules()
      const { getSetting, settings } = await import('@/generator/settingRegistry')
      const { availableCategories } = await import('@/generator/categories')
      const { cyberpunkFlavors } = await import('@/generator/options')
      const { routes } = await import('@/router')

      expect(settings.some(({ id }) => id === 'nothingness')).toBe(enabled)
      expect(routes.filter(({ path }) => path.startsWith('/nothingness'))).toHaveLength(
        enabled ? 4 : 0,
      )
      expect(
        routes.filter(({ path }) => path.includes('/cyberpunk/') && path.includes('prog-songs')),
      ).toHaveLength(enabled ? 2 : 0)
      for (const { id: flavor } of cyberpunkFlavors) {
        expect(availableCategories({ flavor }).map(({ id }) => id)).not.toContain('prog-songs')
      }
      const setting = getSetting('nothingness')
      expect(setting.id).toBe(enabled ? 'nothingness' : 'cyberpunk')
      expect(setting.defaultCategory).toBe(enabled ? 'prog-songs' : 'runners')
      expect(availableCategories({ setting: 'nothingness' }).map(({ id }) => id)).toEqual(
        enabled ? ['prog-songs', 'life'] : availableCategories().map(({ id }) => id),
      )
    },
  )
})
