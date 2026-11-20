import { fashionAttributes, fashionSlots, fashionTags, fashionTiers } from '@/data/fashion'
import { capitalize } from '@/helper/capitalize'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'
import type { Generated } from '@/patterns/types'

export function fashionAttributePair(): string {
  const first = randomFrom(fashionAttributes)
  const second = randomFrom(fashionAttributes.filter((attribute) => attribute !== first))
  return `${capitalize(first)}, ${capitalize(second)}`
}

export function withFashionAttributes(person: Generated): Generated {
  const attributes = fashionAttributePair()
  const description = person.secondary?.trim()
  return {
    ...person,
    secondary: description ? `${description} · ${attributes}` : attributes,
  }
}

export function fashionItems(): Generated {
  const attribute = randomFrom(fashionAttributes)
  const firstTag = randomFrom(fashionTags)
  const tags = [firstTag]
  if (p(0.2)) {
    const remainingTags = fashionTags.filter((tag) => tag !== firstTag)
    if (remainingTags.length) tags.push(randomFrom(remainingTags))
  }
  const slot = randomFrom(fashionSlots)
  const item = randomFrom<string>(slot.items)
  return {
    primary: `${capitalize(attribute)} ${tags.join(' ')} ${item}`,
    details: `Tier ${randomFrom(fashionTiers)}`,
  }
}
