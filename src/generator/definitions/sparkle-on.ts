import { fashionItems } from '@/patterns/sparkle-on/fashion'
import { sparkleName } from '@/patterns/sparkle-on/names'
import { designers } from '@/patterns/sparkle-on/designers'
import type { Category } from '../categoryTypes'

function sparkleOnCategory(category: Category): Category {
  return {
    ...category,
    generate(options) {
      return category.generate({
        ...options,
        excludeTags: [...(options.excludeTags ?? []), 'shadowrun', 'cyberpunk2020-2077'],
      })
    },
  }
}

export const sparkleOnCategories: Category[] = __SPARKLE_ON__
  ? (
      [
        { id: 'fashion-items', label: 'Fashion Items', group: 'Equipment', generate: fashionItems },
        { id: 'designers', label: 'Designers', group: 'People', generate: designers },
        { id: 'mixed', label: 'Names', group: 'People', gender: true, generate: sparkleName },
      ] satisfies Category[]
    ).map(sparkleOnCategory)
  : []
