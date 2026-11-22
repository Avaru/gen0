import { expect, it, vi } from 'vitest'
import { GENUS } from '@/builders/types'
import { generateNames } from '@/generator/categories'
import { sparkleOnEnabled } from '@/generator/settingRegistry'
import { nationalName } from '@/patterns/cyberpunk/nationality/nameParts'
import { runnerName } from '@/patterns/cyberpunk/runners/names'

it.runIf(sparkleOnEnabled)(
  'shows Designer tags, aspect, faction, occupation, and twist in that order',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75)
    const options = { setting: 'sparkle-on' } as const
    expect(generateNames('designers', 1, options)).toEqual([
      {
        primary: runnerName(options),
        fashionAttributes: ['lively', 'elegant'],
        details:
          'Tags: Mori\nBitter · Deniable PMC operatives · Medical Examiner\nAll of the Designers received the same anonymous warning',
      },
    ])
  },
)

it.runIf(sparkleOnEnabled).each([
  [0.1, 'us-american'],
  [0.5, 'british'],
  [0.9, 'french'],
] as const)(
  'uses a female personal name from the selected tradition (%s, %s)',
  (draw, tradition) => {
    vi.spyOn(Math, 'random')
      .mockReturnValue(0.75)
      .mockReturnValueOnce(0.32)
      .mockReturnValueOnce(draw)
    const options = { setting: 'sparkle-on' } as const
    const [designer] = generateNames('designers', 1, options)
    expect(designer?.primary).toBe(nationalName(tradition, GENUS.F, undefined, options))
  },
)

it.runIf(sparkleOnEnabled)(
  'falls back to an alias when all three name traditions are excluded',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75).mockReturnValueOnce(0)
    const options = {
      setting: 'sparkle-on' as const,
      excludeTags: ['us-american', 'british', 'french'],
    }
    const [designer] = generateNames('designers', 1, options)
    expect(designer?.primary).toBe(runnerName(options))
  },
)

it.runIf(sparkleOnEnabled)('gives a Designer two distinct tags when rolling a second tag', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const [designer] = generateNames('designers', 1, { setting: 'sparkle-on' })
  expect(designer?.details?.split('\n')[0]).toBe('Tags: Adventure, Animal')
})

it.runIf(sparkleOnEnabled)(
  'keeps the Designer result when the personality pool is excluded',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75)
    const [designer] = generateNames('designers', 1, {
      setting: 'sparkle-on',
      excludeTags: ['character'],
    })
    expect(designer?.details?.split('\n')).toEqual([
      'Tags: Mori',
      'Deniable PMC operatives · Medical Examiner',
      'All of the Designers received the same anonymous warning',
    ])
  },
)
