import { expect, it, vi } from 'vitest'
import { generateNames } from '@/generator/categories'
import { sparkleOnEnabled } from '@/generator/settingRegistry'
import { runnerName } from '@/patterns/cyberpunk/runners/names'

it.runIf(sparkleOnEnabled)(
  'generates a Designer with a job and faction, distinct attributes, a personality and a twist',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75)
    const options = { setting: 'sparkle-on' } as const
    expect(generateNames('designers', 1, options)).toEqual([
      {
        primary: runnerName(options),
        secondary: 'Lively, Elegant',
        details:
          'Medical Examiner · Deniable PMC operatives\nBitter\nAll of the Designers received the same anonymous warning',
      },
    ])
  },
)

it.runIf(sparkleOnEnabled)(
  'keeps the Designer result when the personality pool is excluded',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75)
    const [designer] = generateNames('designers', 1, {
      setting: 'sparkle-on',
      excludeTags: ['character'],
    })
    expect(designer?.details?.split('\n')).toEqual([
      'Medical Examiner · Deniable PMC operatives',
      'All of the Designers received the same anonymous warning',
    ])
  },
)
