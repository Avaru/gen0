import type { NameGender } from '@/data/nameTypes'
import { canComposeName } from './availability'
import { isNameNationality, type NameNationality } from './traditions'
import { isEntryAvailable } from '@/builders/availability'
import { sovereignties, type Sovereignty, type SovereigntyMix } from '@/data/sovereignties'
import { pendingNationalities } from '@/data/names/pending'
import { getName } from '@/generator/names'
import type { GenerationOptions } from '@/generator/options'
import { randomGenus } from '@/helper/randomGenus'
import { randomByWeight } from '@/helper/weightedRandomFrom'
import { getNamePools, type NamePools } from '@/builders/namePools'
import { namedCharacter } from '../people/jobs'
import { nationalName } from './nameParts'
import type { Generated } from '@/patterns/types'

type AvailableMix = SovereigntyMix & { nationality: NameNationality }
const mixes = new WeakMap<NamePools, Map<string, readonly AvailableMix[]>>()

export function pendingSovereigntyPools(state: Sovereignty): string[] {
  return pendingNationalities
    .filter((pool) => state.mix.some((part) => part.nationality === pool.id))
    .map((pool) => pool.label)
}

/** Remove excluded, empty, and gender-incompatible traditions before choosing. */
export function sovereigntyMix(
  state: Sovereignty,
  genus: NameGender,
  options: GenerationOptions = {},
): readonly AvailableMix[] {
  const pools = getNamePools(options)
  const available = mixes.get(pools) ?? new Map<string, readonly AvailableMix[]>()
  const key = JSON.stringify([state.id, genus])
  const cached = available.get(key)
  if (cached) return cached
  const parts = Object.freeze(
    state.mix.filter(
      (part): part is AvailableMix =>
        isNameNationality(part.nationality) && canComposeName(pools, part.nationality, genus),
    ),
  )
  available.set(key, parts)
  mixes.set(pools, available)
  return parts
}

export function bySovereignty(
  id: string,
  genus: NameGender = randomGenus(true),
  options: GenerationOptions = {},
): Generated {
  const state = sovereignties.find((item) => item.id === id)
  if (!state || !isEntryAvailable(state, options))
    throw new Error('Choose a sovereignty available in this flavor.')
  return generateRegionalName(state, genus, options)
}

/** Shared complete-name mixing for sovereignty and continent entries. */
export function generateRegionalName(
  state: Sovereignty,
  genus: NameGender = randomGenus(true),
  options: GenerationOptions = {},
): Generated {
  if (!isEntryAvailable(state, options))
    throw new Error('Choose a name region available in this flavor.')
  const parts = sovereigntyMix(state, genus, options)
  if (!parts.length) {
    const pending = pendingSovereigntyPools(state)
    throw new Error(
      pending.length
        ? `${getName(state, options.flavor)} names are TODO. Missing pools: ${pending.join(', ')}.`
        : 'No names match this region and these settings. Enable more name pools.',
    )
  }
  const { nationality } = randomByWeight(parts)
  return namedCharacter(nationalName(nationality, genus, undefined, options), options)
}
