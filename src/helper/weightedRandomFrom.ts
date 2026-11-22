import { rng } from './rng'

/** Select an entry in proportion to its positive weight. */
export function randomByWeight<T extends { weight: number }>(items: readonly T[]): T {
  let pick = rng() * items.reduce((total, item) => total + item.weight, 0)
  for (const item of items) {
    pick -= item.weight
    if (pick < 0) return item
  }
  const last = items[items.length - 1]
  if (!last) throw new Error('Cannot choose from an empty list.')
  return last
}

// Preserve the old preference for entries earlier in the list.
export function randomFromWeighted<T>(items: T[], factor = 0.75): T {
  for (const [index, item] of items.entries()) {
    if (rng() > factor / (items.length - index)) return item
  }
  const last = items[items.length - 1]
  if (last === undefined) throw new Error('Cannot choose from an empty list.')
  return last
}
