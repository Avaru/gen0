import { expect, it, vi } from 'vitest'
import { generateNames } from '@/generator/categories'
import { sparkleOnEnabled } from '@/generator/settingRegistry'

it.runIf(sparkleOnEnabled).each([
  ['SSS', 0, 'Adventure Animal Bracelet', ['sexy', 'warm']],
  ['SS', 0.2, 'Adventure Animal Bracelet', ['sexy']],
  ['S', 0.3, 'Adventure Animal Bracelet', ['sexy']],
  ['A', 0.5, 'Adventure Animal Bracelet', ['sexy']],
  ['B', 0.6, 'Adventure Animal Bracelet', ['sexy']],
  ['C', 0.8, 'Adventure Bracelet', ['sexy']],
  ['D', 0.9, 'Bracelet', ['sexy']],
] as const)(
  'uses the tier %s tag and attribute counts',
  (tier, roll, primary, fashionAttributes) => {
    vi.spyOn(Math, 'random').mockReturnValue(0).mockReturnValueOnce(roll)
    expect(generateNames('fashion-items', 1, { setting: 'sparkle-on' })).toEqual([
      { primary, fashionAttributes, details: `Tier ${tier}` },
    ])
  },
)

it.runIf(sparkleOnEnabled)(
  'shows two distinct attributes and moves the Mixed name occupation to Details',
  () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.75)
    const [mixed] = generateNames('mixed', 1)
    const { secondary: occupation, ...name } = mixed!
    expect(occupation).toBeTruthy()
    expect(generateNames('mixed', 1, { setting: 'sparkle-on' })).toEqual([
      { ...name, occupation, fashionAttributes: ['lively', 'elegant'] },
    ])
  },
)

it.runIf(sparkleOnEnabled)('keeps age and attributes for a name without an occupation', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const [mixed] = generateNames('mixed', 1)
  expect(mixed?.secondary).toBeUndefined()
  expect(generateNames('mixed', 1, { setting: 'sparkle-on' })).toEqual([
    { ...mixed, fashionAttributes: ['sexy', 'warm'] },
  ])
})
