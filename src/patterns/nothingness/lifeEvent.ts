import { getNamePools } from '@/builders/namePools'
import { lifeEventTemplates, lifePhdSubjects, lifeWaitYears } from '@/data/life-events'
import { selectNameGender, type GenerationOptions } from '@/generator/options'
import { randomFrom } from '@/helper/randomFrom'
import { corporations } from '@/patterns/cyberpunk/corporations/corporations'
import { CORPORATION_SIZE } from '@/patterns/cyberpunk/corporations/helpers'
import { streets } from '@/patterns/cyberpunk/places/places'
import type { Generated } from '@/patterns/types'

const nameTraditions = ['british', 'us-american', 'spanish', 'russian', 'german'] as const

function givenName(options: GenerationOptions, usedNames: readonly string[] = []) {
  const gender = selectNameGender(options)
  const pools = getNamePools(options)
  const available = nameTraditions
    .map((tradition) =>
      pools.get(tradition, 'given', gender, true).filter(({ value }) => !usedNames.includes(value)),
    )
    .filter((pool) => pool.length > 0)
  return { name: randomFrom(randomFrom(available)).value, gender }
}

function givenNameList(count: 2 | 3 | 4, options: GenerationOptions): string {
  const names: string[] = []
  for (let index = 1; index < count; index++) {
    names.push(givenName(options, names).name)
  }
  const lastName = givenName(options, names).name
  const conjunction = count === 2 ? ' and ' : ', and '
  return `${names.join(', ')}${conjunction}${lastName}`
}

export function lifeEvent(options: GenerationOptions = {}): Generated {
  const replacements = {
    person: () => givenName(options).name,
    puppies: () => givenNameList(2, options),
    corporation: () =>
      corporations({
        ...options,
        corporationSize: randomFrom([CORPORATION_SIZE.A, CORPORATION_SIZE.AA]),
      }).primary,
    subject: () => randomFrom(lifePhdSubjects),
    kitten: () => {
      const { name, gender } = givenName(options)
      return `${gender === 'f' ? 'her' : 'him'} ${name}`
    },
    street: () => streets(options).primary,
    players: () => givenNameList(randomFrom([3, 4]), options),
    years: () => randomFrom(lifeWaitYears),
  }

  const event = randomFrom(lifeEventTemplates)
  const template = typeof event === 'string' ? event : randomFrom<string>(event)
  return {
    primary: template.replace(
      /\{(\w+)\}/g,
      (placeholder, key: keyof typeof replacements) => replacements[key]?.() ?? placeholder,
    ),
  }
}
