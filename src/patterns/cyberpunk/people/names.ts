import { selectNameGender, type GenerationOptions } from '@/generator/options'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'
import { capitalize } from '@/helper/capitalize'
import { nationalName } from '../nationality/nameParts'
import { traditionIds } from '../nationality/traditions'
import { availableNameTraditions } from '../nationality/availability'
import { runnerName } from '../runners/names'
import { getNamePools } from '@/builders/namePools'

// Preserve the inherited generic-name pool; Arabic remains separately available.
const genericTraditions = traditionIds.filter((nation) => nation !== 'arabic')

/** A complete personal name, without generating unused character details. */
export function genericName(options: GenerationOptions = {}, includeNickname = true): string {
  const genus = selectNameGender(options)
  const nation = randomFrom(availableNameTraditions(genericTraditions, genus, options))
  const nickname = includeNickname && p() ? runnerName(options) : undefined
  return nationalName(nation, genus, nickname, options)
}

export function givenName(options: GenerationOptions = {}): string {
  const genus = selectNameGender(options)
  return capitalize(randomFrom(getNamePools(options).get(undefined, 'given', genus)).value)
}
