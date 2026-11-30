// @vitest-environment jsdom

import { afterEach, afterAll, beforeAll, beforeEach, describe, it, expect, vi } from 'vitest'
import { mockDialog } from './helpers/dialog'
import { mockMedia } from './helpers/media'
import { enableAutoUnmount, mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '../App.vue'
import { routes as appRoutes } from '../router'
import GeneratorView from '../views/GeneratorView.vue'
import { decodeMothershipCharacter } from '@/helper/mothershipCharacterLink'
import AboutView from '../views/AboutView.vue'
import CharacterView from '../views/CharacterView.vue'
import MothershipCharacterView from '../views/MothershipCharacterView.vue'
import { encodeMothershipCharacter } from '@/helper/mothershipCharacterLink'
import { generateMothershipSheet } from '@/patterns/mothership/character'
import {
  sparkleOnEnabled,
  neverMidnightEnabled,
  nothingnessEnabled,
} from '@/generator/settingRegistry'
import { createTestPinia as createPinia } from './helpers/pinia'

enableAutoUnmount(afterEach)
mockDialog()
const media = mockMedia()
const scroll = vi.fn<(options?: ScrollIntoViewOptions) => void>()
const originalScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
beforeAll(() =>
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: scroll,
  }),
)
let scrollTo: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  localStorage.clear()
  scroll.mockClear()
  scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterAll(() => {
  scrollTo.mockRestore()
  if (originalScroll) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScroll)
  else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
})

async function chooseCategory(wrapper: ReturnType<typeof mount>, value: string) {
  await wrapper.get('#category').trigger('click')
  await wrapper.get(`[data-category="${value}"]`).trigger('click')
}

const routes = appRoutes.map((route) =>
  route.redirect
    ? route
    : {
        path: route.path,
        meta: route.meta,
        component: route.path.endsWith('/about')
          ? AboutView
          : route.path === '/chars/cbrpnk'
            ? CharacterView
            : route.path === '/chars/mothership'
              ? MothershipCharacterView
              : GeneratorView,
      },
)

async function setup(url = '/', attachTo?: HTMLElement) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes,
  })
  await router.push(url)
  await router.isReady()
  const wrapper = mount(App, { attachTo, global: { plugins: [createPinia(), router] } })
  await flushPromises()
  return { wrapper, router }
}

describe('name generator interface', () => {
  it.runIf(nothingnessEnabled)(
    'switches and regenerates Nothingness categories directly without motion',
    async () => {
      const { wrapper, router } = await setup('/cyberpunk/shadowrun/runners')
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(wrapper.get('form button[type="submit"]').classes()).toContain('pulse-a')
      await wrapper.get('nav button[aria-haspopup="dialog"]').trigger('click')
      const option = wrapper.get('[data-setting="nothingness"]')
      expect(option.text()).toBe('Nothingness')
      await option.trigger('click')
      await flushPromises()

      expect(router.currentRoute.value.path).toBe('/nothingness/prog-songs')
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('nothingness')
      expect(wrapper.get('.nothingness-masthead .caption').text()).toBe('Nothingness and Puppies')
      expect(wrapper.get('.nothingness-masthead .brand').text()).toBe('gen0')
      expect(wrapper.find('#results-heading').exists()).toBe(false)
      expect(wrapper.find('section[aria-label="Songs"]').exists()).toBe(true)
      expect(wrapper.find('#category').exists()).toBe(false)
      expect(wrapper.find('input[name="flavor"]').exists()).toBe(false)
      expect(wrapper.findAll('li strong')).toHaveLength(10)
      const buttons = wrapper.get('[role="group"][aria-label="Category"]')
      const songs = buttons.get('button[aria-pressed="true"]')
      const life = buttons.get('button[aria-pressed="false"]')
      expect(songs.text()).toBe('Songs')
      expect(life.text()).toBe('Life')
      await songs.trigger('click')
      await flushPromises()
      expect(songs.classes().some((name) => name.startsWith('pulse-'))).toBe(false)
      expect(wrapper.find('.scramble.animating').exists()).toBe(false)

      await life.trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/nothingness/life')
      expect(life.attributes('aria-pressed')).toBe('true')
      expect(songs.attributes('aria-pressed')).toBe('false')
      expect(wrapper.findAll('section[aria-label="Life"] li strong')).toHaveLength(10)
      expect(wrapper.findAll('li strong').map((item) => item.text())).not.toContain('event')
      await wrapper.get('button[aria-controls="generated-results"]').trigger('click')
      await flushPromises()
      expect(wrapper.findAll('li strong')).toHaveLength(30)
      await life.trigger('click')
      await flushPromises()
      expect(wrapper.findAll('section[aria-label="Life"] li strong')).toHaveLength(10)

      router.back()
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/nothingness/prog-songs')
      expect(songs.attributes('aria-pressed')).toBe('true')
      router.back()
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/cyberpunk/shadowrun/runners')
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('cyberpunk')
      expect(wrapper.get('#results-heading').text()).toBe('Runners')
      const generateNames = wrapper.get('form button[type="submit"]')
      expect(generateNames.classes().some((name) => name.startsWith('pulse-'))).toBe(false)
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(generateNames.classes()).toContain('pulse-a')

      await router.push('/cyberpunk/cp77/prog-songs')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/nothingness/prog-songs')
      await router.push('/nothingness')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/nothingness/prog-songs')
      expect(wrapper.findAll('li strong')).toHaveLength(10)

      await router.push('/nothingness/existence')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/nothingness/life')
      expect(wrapper.findAll('section[aria-label="Life"] li strong')).toHaveLength(10)
      await router.push('/nothingness/existence/about')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/nothingness/life/about')
      expect(wrapper.find('.corp-mode').exists()).toBe(false)
      await router.push('/about?setting=nothingness&category=life')
      await flushPromises()
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('nothingness')
      expect(wrapper.find('.corp-mode').exists()).toBe(false)
      await router.push('/about')
      await flushPromises()
      expect(wrapper.find('.corp-mode').exists()).toBe(true)
    },
  )

  it('switches to Mothership and restores the Cyberpunk theme with browser Back', async () => {
    const { wrapper, router } = await setup('/cyberpunk/shadowrun/runners')
    await wrapper.get('nav button[aria-haspopup="dialog"]').trigger('click')
    await wrapper.get('[data-setting="mothership"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/mothership/generic')
    expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('mothership')
    expect(wrapper.get('#results-heading').text()).toBe('Characters')
    expect(wrapper.findAll('li strong')).toHaveLength(10)
    expect(wrapper.findAll('li div.secondary')).toHaveLength(10)
    expect(wrapper.findAll('li .appearance')).toHaveLength(10)
    expect(wrapper.findAll('li .details')).toHaveLength(10)
    await wrapper.get('.details-toggle input').setValue(false)
    expect(wrapper.find('li .appearance').exists()).toBe(false)
    expect(wrapper.find('li .details').exists()).toBe(false)
    expect(wrapper.get('#category').text()).toBe('Characters')
    expect(wrapper.find('input[name="flavor"]').exists()).toBe(false)
    expect(wrapper.find('nav a[href="/chars/cbrpnk"]').exists()).toBe(false)
    expect(wrapper.get('nav a[href*="/about"]').attributes('href')).toBe(
      '/mothership/generic/about',
    )
    expect(wrapper.findAll('nav > a, nav > button').map((item) => item.text())).toEqual([
      'Char sheet',
      'Setting',
      'About',
    ])
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/cyberpunk/shadowrun/runners')
    expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('cyberpunk')
    expect(wrapper.find('nav a[href="/chars/cbrpnk"]').exists()).toBe(true)
  })

  it('rolls temporary Mothership mini sheets without saving them in the URL', async () => {
    const { wrapper, router } = await setup('/mothership/generic', document.body)
    const actions = wrapper.findAll('li button[title="Open character sheet"]')
    expect(actions).toHaveLength(10)
    expect(wrapper.find('#mothership-mini-sheet').exists()).toBe(false)

    const details = wrapper.get('li .details').text()
    const appearance = wrapper.get('li .details + div').text()
    expect(appearance).toMatch(/^[A-Z]/)
    await wrapper.get('.details-toggle input').setValue(false)
    await actions[0]!.trigger('click')
    const sheet = wrapper.get('#mothership-mini-sheet')
    expect(document.activeElement).toBe(sheet.element)
    expect(sheet.get('h2').text()).toBe(wrapper.get('li strong').text())
    expect(sheet.get('.character-class').text()).toMatch(/^(Marine|Android|Scientist|Teamster)$/)
    for (const item of details.split(' · '))
      expect(sheet.get('.starting-gear').text()).toContain(item)
    expect(sheet.get('.appearance h3').text()).toBe('Appearance')
    expect(sheet.get('.appearance p').text()).toBe(appearance)
    expect(sheet.findAll('.scores dt').map((label) => label.text())).toEqual([
      'Str',
      'Speed',
      'Int',
      'Combat',
      'Sanity',
      'Fear',
      'Body',
    ])
    expect(sheet.findAll('.scores dd').map((value) => value.text())).toEqual(
      Array(7).fill(expect.stringMatching(/^\d+$/)),
    )
    await flushPromises()
    const firstLink = router.currentRoute.value.fullPath
    expect(router.currentRoute.value.query.char).toBeUndefined()
    expect(sheet.findAll('.skills li').length).toBeGreaterThanOrEqual(3)
    expect(
      sheet.findAll('.skill-tier').every((tier) => /^(trained|expert|master)$/.test(tier.text())),
    ).toBe(true)

    await actions[1]!.trigger('click')
    expect(sheet.get('h2').text()).toBe(wrapper.findAll('li strong')[1]!.text())
    await actions[0]!.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe(firstLink)
    const restored = await setup(firstLink)
    expect(restored.wrapper.find('#mothership-mini-sheet').exists()).toBe(false)

    await chooseCategory(wrapper, 'ships')
    await flushPromises()
    expect(wrapper.find('#mothership-mini-sheet').exists()).toBe(false)
    expect(wrapper.find('li button[title="Open character sheet"]').exists()).toBe(false)
  })

  it('carries the mini card resource rolls into the dedicated sheet page', async () => {
    const { wrapper, router } = await setup('/mothership/generic')
    await wrapper.get('li button[title="Open character sheet"]').trigger('click')
    const name = wrapper.get('#mothership-mini-sheet h2').text()
    const mini = wrapper.get('#mothership-mini-sheet')
    const stress = Number(mini.get('output[aria-label="Current Stress"]').text())
    const wounds = Number(mini.get('output[aria-label="Current Wounds"]').text())
    const health = Number(mini.get('output[aria-label="Maximum Health"]').text())
    const credits = Number(mini.get('.credits dd').text())
    expect(router.currentRoute.value.query.char).toBeUndefined()
    await wrapper.get('li button[title="Open detailed character sheet"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/chars/mothership')
    expect(wrapper.find('dialog[open]').exists()).toBe(false)
    expect(wrapper.find('#mothership-mini-sheet').exists()).toBe(false)
    expect(wrapper.findAll('nav > a, nav > button').map((item) => item.text())).toEqual([
      'Name generator',
      'Setting',
      'About',
    ])
    expect(wrapper.find('nav a[href="/chars/mothership"]').exists()).toBe(false)
    const saved = decodeMothershipCharacter(router.currentRoute.value.query.char as string)
    expect(saved.primary).toBe(name)
    expect(saved.mothershipCharacter.stress).toEqual({ current: stress, min: 2 })
    expect(saved.mothershipCharacter.wounds.current).toBe(wounds)
    expect(saved.mothershipCharacter.health.max).toBe(health)
    expect(saved.mothershipCharacter.credits).toBe(credits)
    expect(
      (wrapper.get('input[aria-label="Current Stress"]').element as HTMLInputElement).value,
    ).toBe(String(stress))
    expect(
      (wrapper.get('input[aria-label="Current Wounds"]').element as HTMLInputElement).value,
    ).toBe(String(wounds))
    await wrapper.get('input[aria-label="Minimum Stress"]').setValue('4')
    await wrapper.get('input[aria-label="Current Stress"]').setValue('5')
    await flushPromises()
    expect(
      decodeMothershipCharacter(router.currentRoute.value.query.char as string).mothershipCharacter
        .stress,
    ).toEqual({ current: 5, min: 4 })
  })

  it('generates directly on the Mothership page, saves rerolls and restores browser history', async () => {
    const { wrapper, router } = await setup('/chars/mothership')
    expect(wrapper.get('h1').text()).toContain('Character sheet')
    expect((wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('')
    const generate = wrapper.findAll('button').find((button) => button.text() === 'Generate')!
    await generate.trigger('click')
    await flushPromises()
    expect(wrapper.find('dialog[open]').exists()).toBe(false)
    const first = decodeMothershipCharacter(router.currentRoute.value.query.char as string)
    expect(first.primary.length).toBeGreaterThan(0)
    expect(first.portrait).toBeGreaterThan(0)
    await wrapper.get('textarea[aria-label="Notes"]').setValue('Keep my notes')
    await wrapper.get('button[aria-label="Reroll stats"]').trigger('click')
    await flushPromises()
    const edited = decodeMothershipCharacter(router.currentRoute.value.query.char as string)
    expect(edited.notes).toBe('Keep my notes')
    expect(edited.primary).toBe(first.primary)
    expect(edited.mothershipCharacter.skills).toEqual(first.mothershipCharacter.skills)
    expect(edited.mothershipCharacter.gear).toEqual(first.mothershipCharacter.gear)
    const savedPath = router.currentRoute.value.fullPath
    const next = { ...edited, primary: 'Another character' }
    await router.push({
      path: '/chars/mothership',
      query: { char: encodeMothershipCharacter(next) },
    })
    await flushPromises()
    expect((wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('Another character')
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe(savedPath)
    expect((wrapper.get('#ms-name').element as HTMLInputElement).value).toBe(edited.primary)
    router.forward()
    await flushPromises()
    expect((wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('Another character')
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    await wrapper.get('button.print-button').trigger('click')
    expect(print).toHaveBeenCalledOnce()
    print.mockRestore()
  })

  it('confirms Mothership reset before clearing the saved sheet and URL', async () => {
    const { wrapper, router } = await setup('/chars/mothership', document.body)
    const button = (label: string) =>
      wrapper.findAll('.sheet-toolbar button').find((button) => button.text() === label)!
    expect(button('Reset')).toBeUndefined()
    await button('Generate').trigger('click')
    await wrapper.get('#ms-player').setValue('Keep player')
    await wrapper.get('textarea[aria-label="Notes"]').setValue('Keep notes')
    await flushPromises()
    const saved = router.currentRoute.value.query.char
    await button('Reset').trigger('click')
    expect(button('Generate')).toBeUndefined()
    expect(button('really?')).toBeDefined()
    expect((wrapper.get('#ms-player').element as HTMLInputElement).value).toBe('Keep player')
    expect(router.currentRoute.value.query.char).toBe(saved)
    await button('nah.').trigger('click')
    expect(button('Generate')).toBeDefined()
    expect(router.currentRoute.value.query.char).toBe(saved)
    await button('Reset').trigger('click')
    await button('really?').trigger('click')
    await flushPromises()
    const reset = decodeMothershipCharacter(router.currentRoute.value.query.char as string)
    expect(reset.primary).toBe('')
    expect(reset.playerName).toBeUndefined()
    expect(reset.notes).toBeUndefined()
    expect(reset.mothershipCharacter.skills).toEqual([])
    expect(JSON.parse(localStorage.getItem('gen0.character.mothership')!)).toEqual(reset)
    expect(button('Reset')).toBeUndefined()
    expect(button('Generate')).toBeDefined()
    expect(document.activeElement).toBe(button('Generate').element)
    const restored = await setup(router.currentRoute.value.fullPath)
    expect((restored.wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('')
  })

  it('restores local Mothership edits and gives a character URL priority over them', async () => {
    const saved = { ...generateMothershipSheet(), primary: 'Locally saved' }
    localStorage.setItem('gen0.character.mothership', JSON.stringify(saved))
    const local = await setup('/chars/mothership')
    expect((local.wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('Locally saved')
    await local.wrapper.get('#ms-name').setValue('Latest edit')
    await flushPromises()
    window.dispatchEvent(new Event('pagehide'))
    local.wrapper.unmount()
    const reloaded = await setup('/chars/mothership')
    expect((reloaded.wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('Latest edit')
    const linked = { ...saved, primary: 'From a link' }
    const fromLink = await setup(`/chars/mothership?char=${encodeMothershipCharacter(linked)}`)
    expect((fromLink.wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('From a link')
  })

  it('edits the full Mothership sheet, keeps edits on reopening and restores them from its URL', async () => {
    const { wrapper, router } = await setup('/mothership/generic', document.body)
    await wrapper.get('li button[title="Open detailed character sheet"]').trigger('click')
    await flushPromises()
    const modal = wrapper.get('#mothership-character-sheet')
    expect(router.currentRoute.value.path).toBe('/chars/mothership')
    expect((modal.get('#ms-high-score').element as HTMLInputElement).value).toBe('')
    expect((modal.get('#ms-pronouns').element as HTMLInputElement).value).toMatch(
      /^(he\/him|she\/her|they\/them)$/,
    )
    expect(modal.find('input[aria-label="Minimum Stress"]').exists()).toBe(true)
    for (const label of ['Health', 'Wounds', 'Stress']) {
      expect(
        (modal.get(`input[aria-label="Current ${label}"]`).element as HTMLInputElement).value,
      ).toBe('')
    }
    expect(modal.find('#ms-details').exists()).toBe(false)
    expect(
      (modal.get('textarea[aria-label="Equipment"]').element as HTMLTextAreaElement).value,
    ).toMatch(/Trinket: .+\nPatch: .+/)
    expect(wrapper.find('#mothership-mini-sheet .open-sheet').exists()).toBe(false)
    expect(modal.findAll('h2').map((heading) => heading.text())).not.toContain('Trauma Response')
    expect(modal.get('#ms-pronouns').attributes('list')).toBeUndefined()
    expect(modal.get('.conditions-heading').text()).toBe('Conditions')
    expect(
      (
        modal.get('textarea[aria-labelledby="ms-conditions-heading"]')
          .element as HTMLTextAreaElement
      ).value,
    ).toBe('')
    expect((modal.get('textarea[aria-label="Notes"]').element as HTMLTextAreaElement).value).toBe(
      '',
    )

    await modal.get('#ms-player').setValue('Pat')
    await modal.get('#ms-name').setValue('Edited name')
    await modal.get('#ms-pronouns').setValue('they/them')
    await modal.get('#ms-class').setValue('Marine')
    await modal.get('#ms-high-score').setValue('42')
    await modal.get('button[aria-label="Remove image"]').trigger('click')
    await modal.get('#ms-appearance').setValue('Edited appearance')
    await modal.get('input[aria-label="Strength"]').setValue('55')
    await modal.get('input[aria-label="Sanity"]').setValue('66')
    await modal.get('input[aria-label="Maximum Health"]').setValue('25')
    await modal.get('input[aria-label="Current Health"]').setValue('19')
    await modal.get('input[aria-label="Minimum Stress"]').setValue('3')
    await modal.get('input[aria-label="Current Stress"]').setValue('5')
    await modal.get('textarea[aria-label="Skills"]').setValue('Edited skill')
    await modal.get('textarea[aria-label="Equipment"]').setValue('Edited equipment')
    await modal.get('input[aria-label="Armor Points"]').setValue('8')
    await modal.get('input[aria-label="Credits"]').setValue('123')
    expect(modal.find('#ms-trauma').exists()).toBe(false)
    expect(modal.get('.status-card .trauma-response').text()).toBe(
      'Whenever you panic, every close friendly player must make a Fear save.',
    )
    await modal
      .get('textarea[aria-labelledby="ms-conditions-heading"]')
      .setValue('Edited condition')
    await modal.get('textarea[aria-label="Notes"]').setValue('Edited notes')
    await flushPromises()
    const savedLink = router.currentRoute.value.fullPath
    const saved = decodeMothershipCharacter(router.currentRoute.value.query.char as string)
    expect(saved).toMatchObject({
      primary: 'Edited name',
      playerName: 'Pat',
      pronouns: 'they/them',
      highScore: '42',
      appearance: 'Edited appearance',
      skillsText: 'Edited skill',
      equipmentText: 'Edited equipment',
      armorPoints: 8,
      conditions: 'Edited condition',
      notes: 'Edited notes',
      mothershipCharacter: {
        characterClass: 'Marine',
        scores: { Str: 55, San: 66 },
        health: { current: 19, max: 25 },
        stress: { current: 5, min: 3 },
        credits: 123,
      },
    })
    await router.push('/mothership/generic')
    await flushPromises()
    await wrapper.get('nav a[href="/chars/mothership"]').trigger('click')
    await flushPromises()
    expect((wrapper.get('#ms-high-score').element as HTMLInputElement).value).toBe('42')
    expect(router.currentRoute.value.fullPath).toBe(savedLink)

    const restored = await setup(savedLink)
    await flushPromises()
    expect((restored.wrapper.get('#ms-name').element as HTMLInputElement).value).toBe('Edited name')
    expect((restored.wrapper.get('#ms-high-score').element as HTMLInputElement).value).toBe('42')
    expect(
      (restored.wrapper.get('input[aria-label="Current Health"]').element as HTMLInputElement)
        .value,
    ).toBe('19')
    expect(
      (restored.wrapper.get('input[aria-label="Current Stress"]').element as HTMLInputElement)
        .value,
    ).toBe('5')
    expect(
      (restored.wrapper.get('input[aria-label="Current Wounds"]').element as HTMLInputElement)
        .value,
    ).toBe('')
    await wrapper.get('input[aria-label="Current Health"]').setValue('')
    await wrapper.get('input[aria-label="Current Stress"]').setValue('')
    await flushPromises()
    expect(
      decodeMothershipCharacter(router.currentRoute.value.query.char as string).filledResources,
    ).toEqual([])
    expect(
      decodeMothershipCharacter(restored.router.currentRoute.value.query.char as string),
    ).toEqual(saved)
  })

  it('automatically picks, rerolls and restores a portrait without losing the appearance text', async () => {
    const { wrapper, router } = await setup('/mothership/generic', document.body)
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    try {
      await wrapper.get('li button[title="Open detailed character sheet"]').trigger('click')
      await flushPromises()
      const modal = wrapper.get('#mothership-character-sheet')
      const appearance = decodeMothershipCharacter(
        router.currentRoute.value.query.char as string,
      ).appearance
      expect(appearance).toEqual(expect.any(String))
      expect(modal.find('#ms-appearance').exists()).toBe(false)
      expect(modal.get('.appearance-portrait img').attributes('src')).toMatch(/\/01\.jpg/)
      expect(
        decodeMothershipCharacter(router.currentRoute.value.query.char as string),
      ).toMatchObject({
        appearance,
        portrait: 1,
      })

      await modal.get('button[aria-label="Reroll image"]').trigger('click')
      await flushPromises()
      expect(modal.get('.appearance-portrait img').attributes('src')).toMatch(/\/02\.jpg/)
      random.mockReturnValue(0.999999)
      await modal.get('button[aria-label="Reroll image"]').trigger('click')
      await flushPromises()
      expect(modal.get('.appearance-portrait img').attributes('src')).toMatch(/\/122\.jpg/)
      await modal.get('button[aria-label="Reroll image"]').trigger('click')
      await flushPromises()
      expect(modal.get('.appearance-portrait img').attributes('src')).toMatch(/\/121\.jpg/)

      const savedLink = router.currentRoute.value.fullPath
      const restored = await setup(savedLink, document.body)
      await flushPromises()
      const restoredModal = restored.wrapper.get('#mothership-character-sheet')
      expect(restoredModal.get('.appearance-portrait img').attributes('src')).toMatch(/\/121\.jpg/)
      const remove = restoredModal.get<HTMLButtonElement>('button[aria-label="Remove image"]')
      expect(remove.text()).toBe('')
      expect(remove.find('svg').exists()).toBe(true)
      remove.element.focus()
      await remove.trigger('click')
      await flushPromises()
      expect(document.activeElement).toBe(restoredModal.get('button[aria-label="Image"]').element)
      expect(restoredModal.find('.appearance-portrait').exists()).toBe(false)
      expect((restoredModal.get('#ms-appearance').element as HTMLTextAreaElement).value).toBe(
        appearance,
      )
      const saved = decodeMothershipCharacter(
        restored.router.currentRoute.value.query.char as string,
      )
      expect(saved.portrait).toBeUndefined()
      expect(saved.appearance).toBe(appearance)
      const withoutPortrait = await setup(restored.router.currentRoute.value.fullPath)
      await flushPromises()
      expect(withoutPortrait.wrapper.find('.appearance-portrait').exists()).toBe(false)
      const imageButton = withoutPortrait.wrapper.get('button[aria-label="Image"]')
      expect(imageButton.text()).toBe('')
      expect(imageButton.find('svg').exists()).toBe(true)
      await imageButton.trigger('click')
      await flushPromises()
      expect(withoutPortrait.wrapper.get('.appearance-portrait img').attributes('src')).toMatch(
        /\/122\.jpg/,
      )
    } finally {
      random.mockRestore()
    }
  })

  it('opens old character links on the full page and keeps edits when a link is invalid', async () => {
    const character = generateMothershipSheet()
    const { wrapper, router } = await setup(
      `/mothership/generic?char=${encodeMothershipCharacter(character)}`,
    )
    expect(router.currentRoute.value.path).toBe('/chars/mothership')
    expect((wrapper.get('#ms-name').element as HTMLInputElement).value).toBe(character.primary)
    await router.push({ path: '/chars/mothership', query: { char: 'invalid' } })
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not load this character URL')
    expect((wrapper.get('#ms-name').element as HTMLInputElement).value).toBe(character.primary)
    await router.push('/mothership/generic')
    await flushPromises()
    expect(router.currentRoute.value.query.char).toBeUndefined()
    expect(wrapper.find('#mothership-mini-sheet').exists()).toBe(false)
  })

  it('shows read-only mini resources and credits without limits or trauma response', async () => {
    const { wrapper, router } = await setup('/mothership/generic')
    const actions = wrapper.findAll('li button[title="Open character sheet"]')
    for (const action of [actions[0]!, actions[1]!, actions[0]!]) {
      await action.trigger('click')
      const sheet = wrapper.get('#mothership-mini-sheet')
      const value = (label: string) => Number(sheet.get(`output[aria-label="${label}"]`).text())
      expect(value('Maximum Health')).toBeGreaterThanOrEqual(11)
      expect(value('Maximum Health')).toBeLessThanOrEqual(20)
      expect(value('Current Stress')).toBeGreaterThanOrEqual(2)
      expect(value('Current Stress')).toBeLessThanOrEqual(19)
      expect(value('Current Wounds')).toBeGreaterThanOrEqual(0)
      expect(value('Current Wounds')).toBeLessThanOrEqual(2)
      expect(sheet.findAll('.resources output')).toHaveLength(3)
      expect(sheet.find('button, input').exists()).toBe(false)
      expect(sheet.find('[aria-label="Minimum Stress"]').exists()).toBe(false)
      expect(sheet.find('[aria-label="Maximum Wounds"]').exists()).toBe(false)
      expect(sheet.find('[aria-label="Current Health"]').exists()).toBe(false)
      expect(sheet.find('.trauma-response').exists()).toBe(false)
      expect(sheet.text()).not.toContain('Trauma Response')
      const credits = Number(sheet.get('.credits dd').text())
      expect(credits).toBeGreaterThanOrEqual(50)
      expect(credits).toBeLessThanOrEqual(100_000)
      const gear = sheet.get('.starting-gear')
      expect(gear.get('h3').text()).toBe('Equipment')
      expect(gear.findAll('li').length).toBeGreaterThanOrEqual(2)
      await flushPromises()
      expect(router.currentRoute.value.query.char).toBeUndefined()
    }
  })

  it('shows ship class as secondary text and maintenance issues under Details', async () => {
    const { wrapper, router } = await setup('/mothership/generic')
    await chooseCategory(wrapper, 'ships')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/mothership/ships')
    expect(wrapper.get('#results-heading').text()).toBe('Ships')
    const classes = wrapper.findAll('li div.secondary').map((line) => line.text())
    expect(classes).toHaveLength(10)
    for (const line of classes) expect(line).toMatch(/^J[1-3]C-(?:0|I|II|III|IV|V) .+/)
    const issues = wrapper.findAll('li .details').map((detail) => detail.text())
    expect(issues).toHaveLength(10)
    for (const detail of issues) expect(detail).not.toBe('ship')
    await wrapper.get('.details-toggle input').setValue(false)
    expect(wrapper.find('li .details').exists()).toBe(false)
    expect(wrapper.findAll('li div.secondary').map((line) => line.text())).toEqual(classes)
    await wrapper.get('.details-toggle input').setValue(true)
    expect(wrapper.findAll('li .details').map((detail) => detail.text())).toEqual(issues)
  })

  it.runIf(neverMidnightEnabled)(
    'changes to Never Midnight and restores Cyberpunk with browser Back',
    async () => {
      const { wrapper, router } = await setup('/cyberpunk/shadowrun/runners', document.body)
      const trigger = wrapper.get('nav button[aria-haspopup="dialog"]')
      await trigger.trigger('click')
      const dialog = wrapper.get('nav dialog')
      expect((dialog.element as HTMLDialogElement).open).toBe(true)
      expect(document.activeElement).toBe(dialog.get('.close').element)
      await dialog.get('[data-setting="cyberpunk"]').trigger('click')
      await flushPromises()
      expect(document.activeElement).toBe(trigger.element)
      expect(router.currentRoute.value.path).toBe('/cyberpunk/shadowrun/runners')
      await trigger.trigger('click')
      await wrapper.get('[data-setting="never-midnight"]').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/never-midnight/german')
      expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('never-midnight')
      expect(wrapper.find('nav a[href="/chars/cbrpnk"]').exists()).toBe(false)
      expect(wrapper.find('input[name="flavor"]').exists()).toBe(false)
      expect(wrapper.get('header .caption').text()).toBe('Never Midnight\nName generator')
      expect(wrapper.findAll('li')).toHaveLength(10)
      await chooseCategory(wrapper, 'polish')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/never-midnight/polish')
      router.back()
      await flushPromises()
      router.back()
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/cyberpunk/shadowrun/runners')
      expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('cyberpunk')
      expect(wrapper.find('nav a[href="/chars/cbrpnk"]').exists()).toBe(true)
      wrapper.unmount()
    },
  )

  it.runIf(neverMidnightEnabled)(
    'restores Never Midnight country and name forms from a direct link',
    async () => {
      const { wrapper, router } = await setup('/never-midnight/russian?gender=f&flavor=shadowrun')
      expect(router.currentRoute.value.fullPath).toBe('/never-midnight/russian?gender=f')
      expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('never-midnight')
      expect(wrapper.get('#results-heading').text()).toBe('Russian')
      expect(wrapper.findAll('li')).toHaveLength(10)
      expect(wrapper.find('input[name="gender"][value="f"]').element).toHaveProperty(
        'checked',
        true,
      )
      wrapper.unmount()
    },
  )

  it.each(['generic', 'shadowrun', 'cp77'])(
    'restores the %s flavor from its short URL',
    async (flavor) => {
      const path = `/cyberpunk/${flavor}/german?gender=f`
      const { wrapper, router } = await setup(path)
      expect(router.currentRoute.value.fullPath).toBe(path)
      const value =
        flavor === 'generic' ? 'cyberpunk' : flavor === 'cp77' ? 'cyberpunk2020-2077' : flavor
      expect(wrapper.get(`input[name="flavor"][value="${value}"]`).element).toHaveProperty(
        'checked',
        true,
      )
      wrapper.unmount()
    },
  )

  it('scrolls to the top for top-menu navigation without scrolling for category changes', async () => {
    const { wrapper, router } = await setup('/cyberpunk/generic/german', document.body)
    const focus = vi.spyOn(wrapper.get('main').element as HTMLElement, 'focus')
    try {
      expect(scrollTo).not.toHaveBeenCalled()
      await chooseCategory(wrapper, 'russian')
      await flushPromises()
      expect(scrollTo).not.toHaveBeenCalled()
      for (const label of [
        'About',
        'Char sheet',
        'Name generator',
        'Char sheet',
        'Name generator',
      ]) {
        const link = wrapper.findAll('nav a').find((link) => link.text() === label)!
        await link.trigger('click')
        await flushPromises()
        expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' })
      }
      expect(scrollTo).toHaveBeenCalledTimes(5)
      expect(focus).toHaveBeenLastCalledWith({ preventScroll: true })
      scrollTo.mockClear()
      router.back()
      await flushPromises()
      router.forward()
      await flushPromises()
      expect(scrollTo).not.toHaveBeenCalled()
      expect(focus).toHaveBeenLastCalledWith({ preventScroll: true })
      // Block jsdom's default document navigation after the app has handled the event.
      wrapper.element.addEventListener('click', (event: Event) => event.preventDefault(), {
        once: true,
      })
      await wrapper.get('nav a').trigger('click', { ctrlKey: true })
      await flushPromises()
      expect(scrollTo).not.toHaveBeenCalled()
    } finally {
      focus.mockRestore()
      wrapper.unmount()
    }
  })

  it.each([
    ['/cyberpunk/generic/german?gender=f', '/chars/cbrpnk'],
    ['/cyberpunk/shadowrun/corporations?size=a', '/chars/cbrpnk'],
    ['/cyberpunk/cp77/german?gender=f', '/chars/cbrpnk'],
  ])('switches to Generic from %s when opening the sheet', async (url, expected) => {
    const { wrapper, router } = await setup(url)
    const link = wrapper.findAll('nav a').find((item) => item.text() === 'Char sheet')!
    expect(link.attributes('href')).toBe(expected)
    await link.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(expected)
    expect(typeof router.currentRoute.value.query.char).toBe('string')
    expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('cyberpunk')
    expect(wrapper.find('nav a[href="/cyberpunk/generic/runners"]').exists()).toBe(true)
    expect(wrapper.findAll('nav > a, nav > button').map((item) => item.text())).toEqual([
      'Name generator',
      'Setting',
      'About',
    ])
    expect(wrapper.find('nav a[href="/chars/cbrpnk"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('opens the character sheet in Generic, retains edits across navigation, and returns to Generic', async () => {
    const { wrapper, router } = await setup('/cyberpunk/cp77/german?gender=f', document.body)
    try {
      await wrapper.get('nav a[href="/chars/cbrpnk"]').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/chars/cbrpnk')
      expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('cyberpunk')
      expect(document.activeElement).toBe(wrapper.get('header h1').element)
      const rating = '[aria-label="Aggressive rating 2"]'
      await wrapper.get(rating).setValue(true)
      await wrapper.get('nav a[href$="/runners/about"]').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.query.char).toBeUndefined()
      await wrapper.get('nav a[href="/chars/cbrpnk"]').trigger('click')
      await flushPromises()
      expect(wrapper.get(rating).element).toHaveProperty('checked', true)
      expect(wrapper.get('[aria-label="Aggressive rating 1"]').element).toHaveProperty(
        'checked',
        true,
      )
      await wrapper.get('nav a').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.fullPath).toBe('/cyberpunk/generic/runners')
    } finally {
      wrapper.unmount()
    }
  })
  it.each(['shadowrun', 'cyberpunk2020-2077'])(
    'keeps the sheet Generic when a direct link or query update requests %s',
    async (flavor) => {
      const { wrapper, router } = await setup(`/chars/cbrpnk?flavor=${flavor}`)
      expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('cyberpunk')
      expect(wrapper.find('nav a[href="/cyberpunk/generic/runners"]').exists()).toBe(true)
      await router.replace({ path: '/chars/cbrpnk', query: { flavor: 'cyberpunk2020-2077' } })
      await flushPromises()
      expect(wrapper.get('[data-theme]').attributes('data-theme')).toBe('cyberpunk')
      wrapper.unmount()
    },
  )
  it('supports an empty character sheet on a direct /chars/cbrpnk link', async () => {
    const { wrapper } = await setup('/chars/cbrpnk')
    expect(wrapper.get('h1').text()).toBe('CBR+PNK Runner sheet')
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get('header .caption').text()).toBe('CBR+PNK Runner sheet')
    expect(wrapper.find('form h1').exists()).toBe(false)
    expect(wrapper.get('[aria-label="Aggressive rating 1"]').element).toHaveProperty(
      'checked',
      false,
    )
    expect(wrapper.get('[aria-label="Aggressive rating 2"]').element).toHaveProperty(
      'checked',
      false,
    )
    wrapper.unmount()
  })
  it.each(['/about', '/cyberpunk/shadowrun/german/about'])(
    'does not focus content when loading %s',
    async (url) => {
      const history = createMemoryHistory()
      history.push(url)
      const router = createRouter({
        history,
        routes,
      })
      // Mount before the initial navigation finishes, as in main.ts.
      const wrapper = mount(App, {
        attachTo: document.body,
        global: { plugins: [createPinia(), router] },
      })
      try {
        await router.isReady()
        await flushPromises()
        expect(wrapper.get('h1').text()).toBe('About gen 0')
        expect(document.activeElement).toBe(document.body)
      } finally {
        wrapper.unmount()
      }
    },
  )
  it('focuses new page content while keeping focus on controls for setting changes', async () => {
    const { wrapper, router } = await setup('/cyberpunk/generic/german', document.body)
    try {
      const flavor = wrapper.get('input[name="flavor"][value="cyberpunk"]')
        .element as HTMLInputElement
      flavor.focus()
      await router.push('/cyberpunk/generic/russian')
      await flushPromises()
      expect(document.activeElement).toBe(flavor)
      await wrapper.get('nav a[href*="/about"]').trigger('click')
      await flushPromises()
      expect(wrapper.get('h1').text()).toBe('About gen 0')
      expect(document.activeElement).toBe(wrapper.get('main').element)
      await wrapper.get('nav a').trigger('click')
      await flushPromises()
      expect(document.activeElement).toBe(wrapper.get('main').element)
      router.back()
      await flushPromises()
      expect(wrapper.get('h1').text()).toBe('About gen 0')
      expect(document.activeElement).toBe(wrapper.get('main').element)
    } finally {
      wrapper.unmount()
    }
  })

  it.each([
    ['/cyberpunk/generic/runners', 'Open in character sheet'],
    ['/mothership/generic', 'Open detailed character sheet'],
  ])('reveals and focuses the sheet heading when opening a result from %s', async (url, title) => {
    const { wrapper } = await setup(url, document.body)
    const bounds = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, -200, 200, 30))
    try {
      await wrapper.findAll(`li button[title="${title}"]`)[7]!.trigger('click')
      await flushPromises()
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, left: 0, behavior: 'instant' })
      expect(document.activeElement).toBe(wrapper.get('header h1').element)
    } finally {
      bounds.mockRestore()
      wrapper.unmount()
    }
  })
  it('restores path settings and query options on direct links and fresh app loads', async () => {
    const url = '/cyberpunk/shadowrun/german?gender=f&flavor=cyberpunk&category=corporations'
    const { wrapper, router } = await setup(url)
    expect(router.currentRoute.value.fullPath).toBe('/cyberpunk/shadowrun/german?gender=f')
    expect(wrapper.get('input[name="flavor"][value="shadowrun"]').element).toHaveProperty(
      'checked',
      true,
    )
    expect(wrapper.findAll('li')).toHaveLength(10)
    const saved = router.currentRoute.value.fullPath
    wrapper.unmount()
    const reloaded = await setup(saved)
    expect(reloaded.router.currentRoute.value.fullPath).toBe(saved)
    expect(reloaded.wrapper.get('input[name="gender"][value="f"]').element).toHaveProperty(
      'checked',
      true,
    )
    reloaded.wrapper.unmount()
  })

  it('normalizes incomplete and unsupported paths using existing fallbacks', async () => {
    for (const [url, expected] of [
      ['/cyberpunk/shadowrun', '/cyberpunk/shadowrun/runners'],
      ['/cyberpunk/generic/known-corporations', '/cyberpunk/generic/corporations'],
      ['/cyberpunk/generic/missing', '/cyberpunk/generic/runners'],
      ['/cyberpunk/generic/about', '/cyberpunk/generic/runners'],
    ]) {
      const { wrapper, router } = await setup(url)
      expect(router.currentRoute.value.fullPath).toBe(expected)
      expect(wrapper.findAll('li')).toHaveLength(10)
      wrapper.unmount()
    }
  })

  it('falls back to Generic runners for a saved Birka fashion link', async () => {
    const { wrapper, router } = await setup('/?flavor=birka&category=fashion-items')
    expect(router.currentRoute.value.path).toBe('/cyberpunk/generic/runners')
    expect(router.currentRoute.value.query).toEqual({})
    expect(wrapper.find('input[name="flavor"][value="birka"]').exists()).toBe(false)
    expect(wrapper.find('[data-category="fashion-items"]').exists()).toBe(false)
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it.runIf(sparkleOnEnabled)(
    'opens Sparkle On from the Setting picker and restores it from its route',
    async () => {
      const { wrapper, router } = await setup('/cyberpunk/shadowrun/runners')
      await wrapper.get('nav button[aria-haspopup="dialog"]').trigger('click')
      const settingOption = wrapper.get('[data-setting="sparkle-on"]')
      expect(settingOption.text()).toBe('Sparkle On')
      await settingOption.trigger('click')
      await vi.dynamicImportSettled()
      await flushPromises()

      const sparkleOnPath = '/sparkle-on/designers'
      expect(router.currentRoute.value.path).toBe(sparkleOnPath)
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('sparkle-on')
      expect(wrapper.get('.sparkle-masthead .ink').text()).toBe('gen 0')
      expect(wrapper.get('.sparkle-masthead .caption').text()).toContain('Sparkle On')
      expect(wrapper.find('nav a[href^="/chars"]').exists()).toBe(false)
      expect(wrapper.get('nav a[href$="/about"]').attributes('href')).toBe(`${sparkleOnPath}/about`)
      expect(wrapper.get('#results-heading').text()).toBe('Designers')
      expect(wrapper.find('input[name="flavor"]').exists()).toBe(false)
      expect(wrapper.findAll('li strong')).toHaveLength(10)

      router.back()
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/cyberpunk/shadowrun/runners')
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('cyberpunk')
      router.forward()
      await flushPromises()
      expect(router.currentRoute.value.path).toBe(sparkleOnPath)
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('sparkle-on')

      await wrapper.get('nav a[href$="/about"]').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe(`${sparkleOnPath}/about`)
      expect(wrapper.get('.shell').attributes('data-theme')).toBe('sparkle-on')
      expect(wrapper.get('article h1').text()).toBe('About gen 0')
      expect(wrapper.find('[aria-label="soulless corp mode"]').exists()).toBe(false)

      const reloaded = await setup('/sparkle-on')
      expect(reloaded.router.currentRoute.value.path).toBe(sparkleOnPath)
      expect(reloaded.wrapper.get('#results-heading').text()).toBe('Designers')
      await chooseCategory(reloaded.wrapper, 'fashion-items')
      await flushPromises()
      expect(reloaded.router.currentRoute.value.path).toBe('/sparkle-on/fashion-items')
      expect(reloaded.wrapper.get('#results-heading').text()).toBe('Fashion Items')
      expect(reloaded.wrapper.findAll('li strong')).toHaveLength(10)
      for (const row of reloaded.wrapper.findAll('.result-row')) {
        const tier = row.get('.details').text()
        expect(tier).toMatch(/^Tier (SSS|SS|S|A|B|C|D)$/)
        const attributes = row.get('.secondary .fashion-attributes')
        const entries = attributes.findAll('li')
        expect(entries).toHaveLength(tier === 'Tier SSS' ? 2 : 1)
        for (const entry of entries) {
          expect(entry.get('span').text()).toMatch(/^(Sexy|Warm|Cool|Elegant|Lively|Cute)$/)
          expect(entry.get('img').attributes('alt')).toBe('')
        }
      }
      const itemIcons = reloaded.wrapper.findAll('.fashion-attributes img').length
      await reloaded.wrapper.get('.details-toggle input').setValue(false)
      expect(reloaded.wrapper.find('li .details').exists()).toBe(false)
      expect(reloaded.wrapper.findAll('.fashion-attributes img')).toHaveLength(itemIcons)
      await reloaded.wrapper.get('.details-toggle input').setValue(true)
      const mixedRandom = vi.spyOn(Math, 'random').mockReturnValue(0.75)
      await chooseCategory(reloaded.wrapper, 'mixed')
      await vi.dynamicImportSettled()
      await flushPromises()
      mixedRandom.mockRestore()
      expect(
        reloaded.wrapper
          .findAll('[data-category]')
          .map((option) => option.attributes('data-category')),
      ).toEqual(['fashion-items', 'designers', 'mixed'])
      expect(reloaded.router.currentRoute.value.path).toBe('/sparkle-on/mixed')
      expect(reloaded.wrapper.get('#results-heading').text()).toBe('Names')
      expect(reloaded.wrapper.findAll('li strong')).toHaveLength(10)
      expect(reloaded.wrapper.findAll('.fashion-attributes img')).toHaveLength(20)
      const namedResult = reloaded.wrapper.get('.result-row')
      expect(namedResult.get('.secondary').text()).toBe(
        namedResult.get('.fashion-attributes').text(),
      )
      expect(namedResult.get('.occupation').text()).not.toBe('')
      expect(namedResult.get('.occupation + .age').text()).toMatch(/^\d+ Years$/)
      await reloaded.wrapper.get('.details-toggle input').setValue(false)
      expect(namedResult.find('.occupation').exists()).toBe(false)
      expect(namedResult.findAll('.fashion-attributes img')).toHaveLength(2)
      await reloaded.wrapper.get('.details-toggle input').setValue(true)

      await reloaded.router.push('/sparkle-on/corporations?size=a')
      await flushPromises()
      expect(reloaded.router.currentRoute.value.fullPath).toBe(sparkleOnPath)

      expect(reloaded.wrapper.get('#results-heading').text()).toBe('Designers')
      expect(reloaded.wrapper.findAll('li strong')).toHaveLength(10)
      const designerAttributes = reloaded.wrapper.get('.fashion-attributes')
      const designerSummary = designerAttributes.findAll('li').map((item) => item.text())
      expect(designerSummary).toHaveLength(2)
      expect(new Set(designerSummary).size).toBe(2)
      for (const icon of designerAttributes.findAll('img')) {
        expect(icon.attributes('src')).toMatch(/\/sparkle-on\/\w+\.png$/)
        expect(icon.attributes('alt')).toBe('')
      }
      const designerDetails = reloaded.wrapper.get('li .details').text()
      const [tags, profile] = designerDetails.split('\n')
      expect(designerDetails.split('\n')).toHaveLength(3)
      expect(tags).toMatch(/^Tags: [^·]+$/)
      expect(profile?.split(' · ')).toHaveLength(3)
      expect(designerDetails).not.toMatch(/Personality: |Twist: /)
      expect(reloaded.wrapper.get('li .secondary').text()).toBe(designerAttributes.text())
      await reloaded.wrapper.get('.details-toggle input').setValue(false)
      expect(reloaded.wrapper.find('li .details').exists()).toBe(false)
      expect(designerAttributes.findAll('li').map((item) => item.text())).toEqual(designerSummary)
    },
  )

  it('reveals the first name on manual generation only when it is outside the viewport', async () => {
    const { wrapper } = await setup('/?category=german')
    expect(scroll).not.toHaveBeenCalled()
    const name = wrapper.get('li strong').element
    const bounds = vi.spyOn(name, 'getBoundingClientRect')
    try {
      bounds.mockReturnValue(new DOMRect(0, 100, 200, 30))
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(scroll).not.toHaveBeenCalled()

      bounds.mockReturnValue(new DOMRect(0, window.innerHeight - 10, 200, 30))
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(scroll.mock.contexts[scroll.mock.contexts.length - 1]).toBe(name)
      expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'smooth' })

      media.add('(prefers-reduced-motion: reduce)')
      bounds.mockReturnValue(new DOMRect(0, -40, 200, 30))
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'instant' })
    } finally {
      bounds.mockRestore()
      wrapper.unmount()
    }
  })

  it('keeps desktop category choices in place, including choosing the current category', async () => {
    media.add('(min-width: 56rem)')
    const { wrapper, router } = await setup('/?category=german')
    for (const category of ['corporations', 'corporations', 'german']) {
      await chooseCategory(wrapper, category)
      await flushPromises()
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      expect(router.currentRoute.value.params.category).toBe(category)
      expect(wrapper.findAll('li')).toHaveLength(10)
      expect(scroll).not.toHaveBeenCalled()
    }
    wrapper.unmount()
  })

  it('keeps phone category choices in place, including choosing the current category', async () => {
    const { wrapper, router } = await setup('/cyberpunk/generic/german')
    await wrapper.get('#category').trigger('click')
    await wrapper.get('.close').trigger('click')
    expect(scroll).not.toHaveBeenCalled()
    for (const category of ['corporations', 'corporations', 'german']) {
      await chooseCategory(wrapper, category)
      await flushPromises()
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      expect(router.currentRoute.value.params.category).toBe(category)
      expect(wrapper.findAll('li')).toHaveLength(10)
      expect(scroll).not.toHaveBeenCalled()
    }
    router.back()
    await flushPromises()
    expect(scroll).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('adds twenty names at the bottom without moving the viewport or replacing existing names', async () => {
    const height = vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(2000)
    const position = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0)
    const { wrapper } = await setup('/cyberpunk/generic/german')
    try {
      expect(wrapper.text()).not.toContain('Generate more')
      const original = wrapper.findAll('li').map((item) => item.text())
      position.mockReturnValue(100)
      window.dispatchEvent(new Event('scroll'))
      await flushPromises()
      expect(wrapper.findAll('li')).toHaveLength(10)

      position.mockReturnValue(2000 - window.innerHeight)
      window.dispatchEvent(new Event('scroll'))
      window.dispatchEvent(new Event('scroll'))
      await flushPromises()
      expect(wrapper.findAll('li')).toHaveLength(30)
      expect(
        wrapper
          .findAll('li')
          .slice(0, 10)
          .map((item) => item.text()),
      ).toEqual(original)
      expect(scroll).not.toHaveBeenCalled()

      height.mockReturnValue(4000)
      position.mockReturnValue(2000 - window.innerHeight - 100)
      window.dispatchEvent(new Event('scroll'))
      await flushPromises()
      expect(wrapper.findAll('li')).toHaveLength(30)
      position.mockReturnValue(4000 - window.innerHeight)
      window.dispatchEvent(new Event('scroll'))
      await flushPromises()
      expect(wrapper.findAll('li')).toHaveLength(50)
      expect(scroll).not.toHaveBeenCalled()
      await chooseCategory(wrapper, 'corporations')
      await flushPromises()
      expect(wrapper.findAll('li')).toHaveLength(10)
    } finally {
      wrapper.unmount()
      height.mockRestore()
      position.mockRestore()
    }
  })

  it('loads one batch on request, keeps focus, and announces the new total outside the busy panel', async () => {
    const { wrapper } = await setup('/cyberpunk/generic/german', document.body)
    const button = wrapper.get<HTMLButtonElement>('button[aria-controls="generated-results"]')
    expect(button.text()).toBe('Load 20 more')
    button.element.focus()
    await button.trigger('click')
    await flushPromises()
    expect(wrapper.findAll('#generated-results > li')).toHaveLength(30)
    expect(document.activeElement).toBe(button.element)
    const status = wrapper.get('main [role="status"]')
    expect(status.element.closest('[aria-busy]')).toBeNull()
    expect(status.text()).toBe('20 more results loaded, 30 total.')
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('opens About and returns with the selected settings and theme, including a direct link', async () => {
    const { wrapper, router } = await setup(
      '/?flavor=cyberpunk2020-2077&category=german&gender=f&details=false',
    )
    const query = { ...router.currentRoute.value.query }
    await wrapper.get('nav a[href*="/about"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/cyberpunk/cp77/german/about')
    expect(wrapper.findAll('nav > a, nav > button').map((item) => item.text())).toEqual([
      'Name generator',
      'Char sheet',
      'Setting',
    ])
    expect(wrapper.get('h1').text()).toBe('About gen 0')
    expect(wrapper.text()).toContain('Anton Katzer')
    expect(wrapper.get('.shell').attributes('data-theme')).toBe('cyberpunk')
    expect(wrapper.find('#category').exists()).toBe(false)
    await wrapper.get('nav a').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/cyberpunk/cp77/german')
    expect(router.currentRoute.value.query).toEqual(query)
    expect(wrapper.findAll('li')).toHaveLength(10)
    wrapper.unmount()

    const direct = await setup('/about')
    expect(direct.wrapper.text()).toContain('Anton Katzer')
    expect(direct.wrapper.get('nav a').attributes('href')).toBe('/cyberpunk/generic/runners')
    direct.wrapper.unmount()
  })

  it('keeps the shared appearance while restoring flavors from links and Back/Forward', async () => {
    const { wrapper, router } = await setup('/?flavor=cyberpunk2020-2077&category=runners')
    const theme = () => wrapper.get('.shell').attributes('data-theme')
    expect(theme()).toBe('cyberpunk')
    await wrapper.get('input[name="flavor"][value="shadowrun"]').setValue(true)
    await flushPromises()
    expect(theme()).toBe('cyberpunk')
    router.back()
    await flushPromises()
    expect(theme()).toBe('cyberpunk')
    router.forward()
    await flushPromises()
    expect(theme()).toBe('cyberpunk')
    await wrapper.get('input[name="flavor"][value="cyberpunk"]').setValue(true)
    await flushPromises()
    expect(theme()).toBe('cyberpunk')
    wrapper.unmount()

    const restored = await setup('/?flavor=unknown&category=runners')
    expect(restored.wrapper.get('.shell').attributes('data-theme')).toBe('cyberpunk')
    restored.wrapper.unmount()
  })

  it('restores a continent link, switches its group with the flavor, and returns through history', async () => {
    const { wrapper, router } = await setup('/?category=continent-oceania&gender=f')
    expect(wrapper.get('#category').text()).toContain('Oceania')
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(wrapper.text()).toContain('Some name pools are still TODO: Māori, Aboriginal Australian')
    await wrapper.get('#category').trigger('click')
    const groups = wrapper.findAll('h3').map((item) => item.text())
    expect(groups).toContain('Names by continent')
    expect(groups).not.toContain('Names by sovereignty')
    expect(groups[groups.length - 1]).toBe('Names by nationality')
    expect(
      wrapper
        .findAll('[data-category]')
        .filter(
          (item) =>
            item.attributes('data-category') === 'mixed' ||
            item.attributes('data-category') === 'us-american',
        )
        .map((item) => item.attributes('data-category')),
    ).toEqual(['mixed', 'us-american'])
    await wrapper.get('[aria-label="Close category picker"]').trigger('click')
    await wrapper.get('input[name="flavor"][value="shadowrun"]').setValue(true)
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('runners')
    await wrapper.get('#category').trigger('click')
    expect(wrapper.find('[data-category="continent-oceania"]').exists()).toBe(false)
    expect(wrapper.find('[data-category="sovereignty-ucas"]').exists()).toBe(true)
    await wrapper.get('[aria-label="Close category picker"]').trigger('click')
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('continent-oceania')
    expect(router.currentRoute.value.query.gender).toBe('f')
    expect(wrapper.findAll('li')).toHaveLength(10)
    wrapper.unmount()
  })

  it('changes the sovereignty list and selected labels with the flavor and restores history', async () => {
    const { wrapper, router } = await setup(
      '/?flavor=shadowrun&category=sovereignty-japan&gender=f',
    )
    expect(wrapper.get('#category').text()).toContain('Japanese Imperial State')
    expect(wrapper.findAll('li')).toHaveLength(10)
    await wrapper.get('#category').trigger('click')
    expect(wrapper.find('[data-category="sovereignty-ucas"]').exists()).toBe(true)
    expect(wrapper.find('[data-category="sovereignty-nusa"]').exists()).toBe(false)
    await wrapper.get('[aria-label="Close category picker"]').trigger('click')
    await wrapper.get('input[name="flavor"][value="cyberpunk2020-2077"]').setValue(true)
    await flushPromises()
    expect(wrapper.get('#category').text()).toContain('Japan')
    expect(router.currentRoute.value.params.category).toBe('sovereignty-japan')
    await wrapper.get('#category').trigger('click')
    expect(wrapper.find('[data-category="sovereignty-nusa"]').exists()).toBe(true)
    expect(wrapper.find('[data-category="sovereignty-ucas"]').exists()).toBe(false)
    await wrapper.get('[data-category="sovereignty-nusa"]').trigger('click')
    await flushPromises()
    router.back()
    await flushPromises()
    router.back()
    await flushPromises()
    expect(wrapper.get('#category').text()).toContain('Japanese Imperial State')
    await wrapper.get('input[name="flavor"][value="cyberpunk"]').setValue(true)
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('runners')
    await wrapper.get('#category').trigger('click')
    expect(wrapper.text()).not.toContain('Names by sovereignty')
    wrapper.unmount()
  })

  it('explains missing pools and restores TODO entries from links', async () => {
    const { wrapper } = await setup(
      '/?flavor=shadowrun&category=sovereignty-native-american-nations',
    )
    expect(wrapper.text()).toContain('Some name pools are still TODO: Salish')
    expect(wrapper.findAll('li')).toHaveLength(10)
    await chooseCategory(wrapper, 'salish')
    await flushPromises()
    expect(wrapper.get('#category').text()).toContain('Salish TODO')
    expect(wrapper.get('[role="alert"]').text()).toContain('pool is empty')
    expect(wrapper.findAll('li')).toHaveLength(0)
    wrapper.unmount()
  })

  it('restores the Mixed category and its gender selection from the URL', async () => {
    const { wrapper, router } = await setup('/?category=mixed&gender=f')
    expect(wrapper.get('#category').attributes('data-value')).toBe('mixed')
    expect(wrapper.get('#category').text()).toBe('Mixed')
    expect(
      (wrapper.get('input[name="gender"][value="f"]').element as HTMLInputElement).checked,
    ).toBe(true)
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    await chooseCategory(wrapper, 'german')
    await flushPromises()
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('mixed')
    expect(router.currentRoute.value.query.gender).toBe('f')
    expect(wrapper.findAll('li')).toHaveLength(10)
    wrapper.unmount()
  })

  it('generates ten names immediately and replaces them when settings change', async () => {
    const { wrapper, router } = await setup()
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(wrapper.find('#count').exists()).toBe(false)
    expect(router.currentRoute.value.query.count).toBeUndefined()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    await wrapper.get('input[name="flavor"][value="shadowrun"]').setValue(true)
    await flushPromises()
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(router.currentRoute.value.params.flavor).toBe('shadowrun')
    wrapper.unmount()
  })

  it('offers one combined Cyberpunk setting and resets unavailable categories', async () => {
    const { wrapper, router } = await setup()
    expect(
      wrapper.findAll('input[name="flavor"]').map((input) => input.attributes('value')),
    ).toEqual(['cyberpunk', 'shadowrun', 'cyberpunk2020-2077'])
    expect(wrapper.find('button[data-category="known-corporations"]').exists()).toBe(false)
    await wrapper.get('input[name="flavor"][value="cyberpunk2020-2077"]').setValue(true)
    await flushPromises()
    await chooseCategory(wrapper, 'known-corporations')
    await flushPromises()
    await wrapper.get('input[name="flavor"][value="cyberpunk"]').setValue(true)
    await flushPromises()
    expect(wrapper.get('#category').attributes('data-value')).toBe('corporations')
    expect(router.currentRoute.value.params.category).toBe('corporations')
    expect(wrapper.findAll('select')).toHaveLength(0)
    wrapper.unmount()
  })

  it('checks every option by default and selects the other gender when clearing the last choice', async () => {
    const { wrapper, router } = await setup('/?category=german')
    expect(wrapper.findAll('input[name="gender"]')).toHaveLength(2)
    expect(
      wrapper
        .findAll('input[name="gender"]')
        .every((input) => (input.element as HTMLInputElement).checked),
    ).toBe(true)
    expect(wrapper.text()).not.toContain('Any')
    await wrapper.get('input[name="gender"][value="m"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.gender).toBe('f')
    expect(
      wrapper
        .findAll('input[name="gender"]')
        .every((input) => !(input.element as HTMLInputElement).disabled),
    ).toBe(true)
    await wrapper.get('input[name="gender"][value="f"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.gender).toBe('m')
    expect(
      (wrapper.get('input[name="gender"][value="f"]').element as HTMLInputElement).checked,
    ).toBe(false)
    expect(
      (wrapper.get('input[name="gender"][value="m"]').element as HTMLInputElement).checked,
    ).toBe(true)
    await wrapper.get('input[name="gender"][value="m"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.gender).toBe('f')
    expect(
      (wrapper.get('input[name="gender"][value="f"]').element as HTMLInputElement).checked,
    ).toBe(true)
    expect(
      (wrapper.get('input[name="gender"][value="m"]').element as HTMLInputElement).checked,
    ).toBe(false)
    await wrapper.get('input[name="gender"][value="m"]').setValue(true)
    await flushPromises()
    expect(router.currentRoute.value.query.gender).toBeUndefined()
    expect(
      (wrapper.get('input[name="gender"][value="f"]').element as HTMLInputElement).disabled,
    ).toBe(false)
    wrapper.unmount()
  })

  it('restores multiple sizes, normalizes duplicates and invalid values, and preserves history', async () => {
    const { wrapper, router } = await setup('/?category=corporations&size=aaa,a,a,invalid')
    expect(router.currentRoute.value.query.size).toBe('a,aaa')
    expect(
      (wrapper.get('input[name="size"][value="aa"]').element as HTMLInputElement).checked,
    ).toBe(false)
    await wrapper.get('input[name="size"][value="a"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('aaa')
    expect(
      wrapper
        .findAll('input[name="size"]')
        .every((input) => !(input.element as HTMLInputElement).disabled),
    ).toBe(true)
    await wrapper.get('input[name="size"][value="aaa"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('a,aa')
    expect(
      (wrapper.get('input[name="size"][value="aaa"]').element as HTMLInputElement).checked,
    ).toBe(false)
    expect((wrapper.get('input[name="size"][value="a"]').element as HTMLInputElement).checked).toBe(
      true,
    )
    expect(
      (wrapper.get('input[name="size"][value="aa"]').element as HTMLInputElement).checked,
    ).toBe(true)
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('aaa')
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('a,aaa')
    router.forward()
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('aaa')
    router.forward()
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('a,aa')
    wrapper.unmount()
    const restored = await setup('/?category=corporations&size=a,aa')
    expect(
      (restored.wrapper.get('input[name="size"][value="aaa"]').element as HTMLInputElement).checked,
    ).toBe(false)
    expect(
      (restored.wrapper.get('input[name="size"][value="a"]').element as HTMLInputElement).checked,
    ).toBe(true)
    expect(
      (restored.wrapper.get('input[name="size"][value="aa"]').element as HTMLInputElement).checked,
    ).toBe(true)
    restored.wrapper.unmount()
  })

  it('restores links and history, and removes irrelevant options', async () => {
    const { wrapper, router } = await setup('/?flavor=shadowrun&category=german&gender=f&count=3')
    expect(
      (wrapper.get('input[name="gender"][value="f"]').element as HTMLInputElement).checked,
    ).toBe(true)
    expect(router.currentRoute.value.query.count).toBeUndefined()
    expect(wrapper.findAll('li')).toHaveLength(10)
    await chooseCategory(wrapper, 'corporations')
    await flushPromises()
    expect(wrapper.find('input[name="gender"]').exists()).toBe(false)
    expect(wrapper.find('input[name="size"]').exists()).toBe(true)
    expect(router.currentRoute.value.query.gender).toBeUndefined()
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('german')
    expect(
      (wrapper.get('input[name="gender"][value="f"]').element as HTMLInputElement).checked,
    ).toBe(true)
    expect(wrapper.findAll('li')).toHaveLength(10)
    router.forward()
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('corporations')
    wrapper.unmount()
  })

  it('toggles details without changing names and keeps the choice across categories and history', async () => {
    const { wrapper, router } = await setup('/?category=german')
    const query = { ...router.currentRoute.value.query }
    const names = wrapper.findAll('strong').map((item) => item.text())
    expect(
      wrapper.findAll('.name > :is(.age, .appearance, .details, .rating)').length,
    ).toBeGreaterThan(0)
    await wrapper.get('input[type="checkbox"]:not([name])').setValue(false)
    await flushPromises()
    expect(wrapper.findAll('.name > :is(.age, .appearance, .details, .rating)')).toHaveLength(0)
    expect(wrapper.findAll('strong').map((item) => item.text())).toEqual(names)
    expect(router.currentRoute.value.query).toEqual(query)
    await chooseCategory(wrapper, 'corporations')
    await flushPromises()
    expect(wrapper.findAll('.name > :is(.age, .appearance, .details, .rating)')).toHaveLength(0)
    expect(
      (wrapper.get('input[type="checkbox"]:not([name])').element as HTMLInputElement).checked,
    ).toBe(false)
    const corporationNames = wrapper.findAll('strong').map((item) => item.text())
    await wrapper.get('input[type="checkbox"]:not([name])').setValue(true)
    await flushPromises()
    expect(
      wrapper.findAll('.name > :is(.age, .appearance, .details, .rating)').length,
    ).toBeGreaterThan(0)
    expect(wrapper.findAll('strong').map((item) => item.text())).toEqual(corporationNames)
    router.back()
    await flushPromises()
    expect(router.currentRoute.value.params.category).toBe('german')
    expect(
      wrapper.findAll('.name > :is(.age, .appearance, .details, .rating)').length,
    ).toBeGreaterThan(0)
    expect(
      (wrapper.get('input[type="checkbox"]:not([name])').element as HTMLInputElement).checked,
    ).toBe(true)
    await wrapper.get('input[type="checkbox"]:not([name])').setValue(false)
    await wrapper.get('nav a[href*="/about"]').trigger('click')
    await flushPromises()
    await wrapper.get('nav a').trigger('click')
    await flushPromises()
    expect(
      (wrapper.get('input[type="checkbox"]:not([name])').element as HTMLInputElement).checked,
    ).toBe(false)
    wrapper.unmount()
  })

  it('ignores old details links and starts each app with details visible', async () => {
    const { wrapper, router } = await setup('/?category=german&details=false')
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(router.currentRoute.value.query.details).toBeUndefined()
    expect(wrapper.findAll('.name div').length).toBeGreaterThan(0)
    expect(
      (wrapper.get('input[type="checkbox"]:not([name])').element as HTMLInputElement).checked,
    ).toBe(true)
    wrapper.unmount()
  })

  it('normalizes unsupported links and ignores legacy batch sizes', async () => {
    const { wrapper, router } = await setup(
      '/?flavor=unknown&category=known-corporations&size=invalid&count=1000',
    )
    expect(router.currentRoute.value.path).toBe('/cyberpunk/generic/corporations')
    expect(router.currentRoute.value.query).toEqual({})
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(wrapper.find('#count').exists()).toBe(false)
    wrapper.unmount()
  })

  it('regenerates when gender or size changes and keeps status announcements out of the visible layout', async () => {
    const { wrapper, router } = await setup('/?category=german')
    expect(wrapper.get('fieldset legend').text()).toBe('Flavor')
    expect(wrapper.get('a[href="#main"]').text()).toBe('Skip to generator')
    await wrapper.get('input[name="gender"][value="m"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.gender).toBe('f')
    expect(wrapper.findAll('li')).toHaveLength(10)
    await chooseCategory(wrapper, 'corporations')
    await flushPromises()
    await wrapper.get('input[name="size"][value="a"]').setValue(false)
    await flushPromises()
    await wrapper.get('input[name="size"][value="aa"]').setValue(false)
    await flushPromises()
    expect(router.currentRoute.value.query.size).toBe('aaa')
    expect(wrapper.findAll('li')).toHaveLength(10)
    expect(wrapper.get('.status').text()).toBe('Names updated.')
    expect(wrapper.text()).not.toMatch(/\d+ names(?: ready)?/)
    expect(wrapper.find('.number').exists()).toBe(false)
    wrapper.unmount()
  })
})
