import { fashionItems, withFashionAttributes } from '@/patterns/sparkle-on/fashion'
import { designers } from '@/patterns/sparkle-on/designers'
import type { Category } from '../categoryTypes'
import { cyberpunkCategories } from './cyberpunk'

const sharedCategoryIds = [
  'device-data',
  'corporations',
  'gangs',
  'restaurants',
  'bars',
  'food-menu',
  'shops',
  'mixed',
]

function sparkleOnCategory(category: Category): Category {
  const mixed = category.id === 'mixed'
  const excludedTags = ['shadowrun', 'cyberpunk2020-2077']
  if (category.id === 'corporations') excludedTags.push('known-corporation')

  return {
    ...category,
    ...(mixed ? { label: 'Names', group: 'People' } : {}),
    generate(options) {
      const result = category.generate({
        ...options,
        excludeTags: [...(options.excludeTags ?? []), ...excludedTags],
      })
      return mixed ? withFashionAttributes(result) : result
    },
  }
}

export const sparkleOnCategories: Category[] = __SPARKLE_ON__
  ? (
      [
        { id: 'fashion-items', label: 'Fashion Items', group: 'Equipment', generate: fashionItems },
        { id: 'designers', label: 'Designers', group: 'People', generate: designers },
        ...cyberpunkCategories.filter(({ id }) => sharedCategoryIds.includes(id)),
      ] satisfies Category[]
    ).map(sparkleOnCategory)
  : []
