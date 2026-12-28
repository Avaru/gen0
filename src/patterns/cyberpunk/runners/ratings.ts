import type { CharacterSheet } from '@/data/characters/types'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'

const variationChance = 0.2

/** Swap a 1 with a 0 or 2 so exactly one point moves and the Approach split stays intact. */
export function varyApproaches(ratings: CharacterSheet['attributeRatings']): void {
  if (!p(variationChance)) return
  const ones = ratings.filter((row) => row.value === 1)
  const others = ratings.filter((row) => row.value === 0 || row.value === 2)
  if (!ones.length || !others.length) return
  const one = randomFrom(ones)
  const other = randomFrom(others)
  one.value = other.value
  other.value = 1
}

/** Move one skill point within a freshly copied profile, retaining its total and rating limit. */
export function varySkills(ratings: CharacterSheet['skillRatings']): void {
  if (!p(variationChance)) return
  const donors = ratings.filter(
    (row) =>
      (row.value === 1 || row.value === 2) &&
      ratings.some((other) => other !== row && other.value !== null && other.value < 2),
  )
  if (!donors.length) return
  const donor = randomFrom(donors)
  const recipients = ratings.filter((row) => row !== donor && row.value !== null && row.value < 2)
  const recipient = randomFrom(recipients)
  donor.value = donor.value === 2 ? 1 : 0
  recipient.value = recipient.value === 1 ? 2 : 1
}
