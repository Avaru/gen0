import { fashionAttributes, fashionSlots, fashionTags, fashionTiers } from '@/data/fashion'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'
import type { Generated } from '@/patterns/types'

export function fashionAttributePair() {
  const first = randomFrom(fashionAttributes)
  const second = randomFrom(fashionAttributes.filter((attribute) => attribute !== first))
  return [first, second] as const
}

export function pickFashionTags(count?: 0 | 1 | 2) {
  if (count === 0) return []
  const firstTag = randomFrom(fashionTags)
  const tags = [firstTag]
  if (count === 2 || (count === undefined && p(0.2))) {
    const remainingTags = fashionTags.filter((tag) => tag !== firstTag)
    if (remainingTags.length) tags.push(randomFrom(remainingTags))
  }
  return tags
}

export function fashionItems(): Generated {
  const tier = randomFrom(fashionTiers)
  const tags = pickFashionTags(tier.tags)
  const slot = randomFrom(fashionSlots)
  const item = randomFrom<string>(slot.items)
  return {
    primary: [...tags, item].join(' '),
    fashionAttributes:
      tier.attributes === 2 ? fashionAttributePair() : [randomFrom(fashionAttributes)],
    details: `Tier ${tier.label}`,
  }
}
