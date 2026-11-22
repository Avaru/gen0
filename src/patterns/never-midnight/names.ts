import { getNamePools } from '@/builders/namePools'
import type { NameGender } from '@/data/nameTypes'
import { canComposeName } from '@/patterns/cyberpunk/nationality/availability'
import { nationalName } from '@/patterns/cyberpunk/nationality/nameParts'
import { selectNameGender, type GenerationOptions } from '@/generator/options'
import { neverMidnightJobs } from '@/data/never-midnight-jobs'
import { capitalize } from '@/helper/capitalize'
import { rng } from '@/helper/rng'
import { randomFrom } from '@/helper/randomFrom'
import { randomByWeight } from '@/helper/weightedRandomFrom'
import { neverMidnightLooks } from './looks'
import { streetAddress } from './address'
import type { Generated } from '@/patterns/types'

export const countries = ['german', 'russian', 'polish'] as const
const berlinerMix = [
  { nationality: 'german', weight: 75 },
  { nationality: 'polish', weight: 10 },
  { nationality: 'russian', weight: 15 },
] as const

/** Reuse personal-name rules, with a uniformly selected adult age. */
export function countryName(
  country: (typeof countries)[number],
  options: GenerationOptions = {},
  gender?: NameGender,
): Generated {
  const age = 18 + Math.floor(rng() * 48)
  const result: Generated = {
    primary: nationalName(country, gender ?? selectNameGender(options), undefined, options),
    age: `${age} years`,
    appearance: capitalize(neverMidnightLooks(options)),
    secondary: capitalize(randomFrom(neverMidnightJobs)),
  }
  if (country === 'german') result.details = berlinAddressDetails()
  return result
}

function berlinAddressDetails(): string {
  const { primary, secondary } = streetAddress()
  return `${primary}, ${secondary}`
}

export function berlinerName(options: GenerationOptions = {}): Generated {
  const gender = selectNameGender(options)
  const pools = getNamePools(options)
  const available = berlinerMix.filter(({ nationality }) =>
    canComposeName(pools, nationality, gender),
  )
  if (!available.length)
    throw new Error('No Berliner names match these settings. Enable more name pools.')
  const { nationality } = randomByWeight(available)
  const result = countryName(nationality, options, gender)
  if (!result.details) result.details = berlinAddressDetails()
  return result
}
