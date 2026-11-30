import { expect, it, vi } from 'vitest'
import { getNamePools } from '@/builders/namePools'
import { lifeEventTemplates, lifePhdSubjects } from '@/data/life-events'
import * as corporationGenerator from '@/patterns/cyberpunk/corporations/corporations'
import { CORPORATION_SIZE } from '@/patterns/cyberpunk/corporations/helpers'
import { nationalityGivenName } from '@/patterns/cyberpunk/nationality/nameParts'
import * as streetGenerator from '@/patterns/cyberpunk/places/places'
import { lifeEvent } from '@/patterns/nothingness/lifeEvent'

const firstTemplates = lifeEventTemplates.map((event) =>
  typeof event === 'string' ? event : event[0],
)

function rollEvent(opening: string, ...draws: number[]) {
  const index = firstTemplates.findIndex((template) => template.startsWith(opening))
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  random.mockReturnValueOnce((index + 0.5) / lifeEventTemplates.length)
  draws.forEach((draw) => random.mockReturnValueOnce(draw))
}

it.each(firstTemplates)('fills the event “%s”', (template) => {
  rollEvent(template)
  const { primary } = lifeEvent()
  expect(primary).toMatch(new RegExp(`^${template.replace(/\{\w+\}/g, '.+')}$`))
  expect(primary).not.toMatch(/[{}]/)
})

const spanishOnly = { excludeTags: ['british', 'us-american', 'russian', 'german'] }

it('gives the puppies two distinct names from the shared pool', () => {
  const options = { ...spanishOnly, genus: 'f' } as const
  rollEvent('Adopted')
  const names = getNamePools(options)
    .get('spanish', 'given', 'f', true)
    .slice(0, 2)
    .map(({ value }) => value)
  expect(lifeEvent(options).primary).toBe(`Adopted two cute puppies, ${names.join(' and ')}`)
})

it.each([
  ['f', 'her'],
  ['m', 'him'],
] as const)('uses the kitten’s name form (%s) with “%s”', (genus, pronoun) => {
  rollEvent('Nursed')
  expect(lifeEvent({ ...spanishOnly, genus }).primary).toBe(
    `Nursed a stray kitten back to health and called ${pronoun} ${nationalityGivenName('spanish', genus)}`,
  )
})

it.each([
  [0, 3],
  [0.5, 4],
] as const)('uses a %s draw to name %s players from the shared pool', (draw, count) => {
  const options = { ...spanishOnly, genus: 'f' } as const
  rollEvent('Started an exciting', draw)
  const names = lifeEvent(options)
    .primary.replace('Started an exciting new roleplaying campaign with ', '')
    .split(/, (?:and )?/)
  expect(names).toEqual(
    getNamePools(options)
      .get('spanish', 'given', 'f', true)
      .slice(0, count)
      .map(({ value }) => value),
  )
})

it.each(lifePhdSubjects)('can award a PhD in %s', (subject) => {
  rollEvent('Finished', (lifePhdSubjects.indexOf(subject) + 0.5) / lifePhdSubjects.length)
  expect(lifeEvent().primary).toBe(`Finished their PhD in ${subject}`)
})

it.each([
  [0, CORPORATION_SIZE.A],
  [0.5, CORPORATION_SIZE.AA],
] as const)('uses a %s draw to pick size %s for the dream job', (draw, size) => {
  const generate = vi.spyOn(corporationGenerator, 'corporations').mockReturnValue({
    primary: 'Test Corporation',
    details: 'Staff details',
  })
  const options = { setting: 'nothingness' } as const
  rollEvent('Has gotten', draw)
  expect(lifeEvent(options)).toEqual({ primary: 'Has gotten a dream job at Test Corporation' })
  expect(generate).toHaveBeenCalledWith({ ...options, corporationSize: size })
})

it.each([
  ['Has received an organ donation', 0, 0],
  ['Has finally received an organ donation', 0.5, 0],
  ['Has received an organ donation after three years', 0.9, 0],
  ['Has received an organ donation after four years', 0.9, 0.5],
  ['Has received an organ donation after five years', 0.9, 0.9],
] as const)('can say “%s”', (expected, timing, years) => {
  rollEvent('Has received', timing, years)
  expect(lifeEvent().primary).toBe(expected)
})

it('can add the wait after the street name', () => {
  const generate = vi.spyOn(streetGenerator, 'streets').mockReturnValue({ primary: 'Test Lane' })
  const options = { setting: 'nothingness' } as const
  rollEvent('Found a flat', 0.9, 0.5)
  expect(lifeEvent(options)).toEqual({ primary: 'Found a flat in Test Lane after four years' })
  expect(generate).toHaveBeenCalledWith(options)
})
