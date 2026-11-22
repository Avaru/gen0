import { capitalize } from '@/helper/capitalize'
import type { GenerationOptions } from '@/generator/options'
import Bits from '@/builders/Bits'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'
import { randomRounded } from '@/helper/randomRounded'
import { randomFromWeighted } from '@/helper/weightedRandomFrom'
import { load, DATA } from '@/builders/load'
import { type Generated } from '@/patterns/types'
import { genericName } from '../people/names'

export const gang = (options: GenerationOptions = {}): Generated => {
  const names = new Bits(load(DATA.NAME_FRAGMENTS, options), { tag: 'gang' })

  const parts = p() ? ['The'] : []
  const prefixes = names.type('prefix').values.map(capitalize)
  const firstPrefix = p(0.8) && prefixes.length ? randomFrom(prefixes) : undefined
  if (firstPrefix) parts.push(firstPrefix)

  const remaining = firstPrefix ? prefixes.filter((prefix) => prefix !== firstPrefix) : prefixes
  if (p(0.5) && remaining.length) parts.push(randomFrom(remaining))

  parts.push(capitalize(names.type('main').take().value))
  if (p(0.3)) parts.push('of', capitalize(names.type('suffix').take().value))

  const details = [capitalize(names.type('attribute').take().value)]
  if (p(0.1)) details.push(capitalize(names.type('attribute').take().value))

  const leadership = ['lead by', 'following', 'paid by', 'controlled by', 'revering']

  details.push(randomFromWeighted(leadership) + ' ' + genericName(options))

  details.push(`${randomRounded(7, 200)} members`)

  return {
    primary: parts.join(' '),
    details: details.join(', '),
  }
}
