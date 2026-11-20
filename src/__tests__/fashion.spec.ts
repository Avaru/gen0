import { expect, it, vi } from 'vitest'
import { generateNames } from '@/generator/categories'
import { sparkleOnEnabled } from '@/generator/settingRegistry'

it.runIf(sparkleOnEnabled)(
  'generates one or two distinct fashion tags with a tier in details',
  () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    random.mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValueOnce(0.2)
    expect(generateNames('fashion-items', 1, { setting: 'sparkle-on' })).toEqual([
      { primary: 'Sexy Adventure Bracelet', details: 'Tier SSS' },
    ])

    random.mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValueOnce(0.199999)
    expect(generateNames('fashion-items', 1, { setting: 'sparkle-on' })).toEqual([
      { primary: 'Sexy Adventure Animal Bracelet', details: 'Tier SSS' },
    ])
  },
)

it.runIf(sparkleOnEnabled)(
  'adds two distinct attributes to Mixed names and preserves the existing result',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75)
    const [mixed] = generateNames('mixed', 1)
    expect(mixed?.secondary).toBeTruthy()
    expect(generateNames('mixed', 1, { setting: 'sparkle-on' })).toEqual([
      { ...mixed, secondary: `${mixed?.secondary} · Lively, Elegant` },
    ])
  },
)

it.runIf(sparkleOnEnabled)('shows attributes cleanly when a mixed name has no job', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const [mixed] = generateNames('mixed', 1)
  expect(mixed?.secondary).toBeUndefined()
  expect(generateNames('mixed', 1, { setting: 'sparkle-on' })).toEqual([
    { ...mixed, secondary: 'Sexy, Warm' },
  ])
})
