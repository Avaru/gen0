import { isEntryAvailable } from '@/builders/availability'
import { runnerTraits } from '@/data/runner-traits'
import { designerFactions, designerJobs, designerTwists } from '@/data/sparkle-on-designers'
import { getName } from '@/generator/names'
import type { GenerationOptions } from '@/generator/options'
import { capitalize } from '@/helper/capitalize'
import { randomFrom } from '@/helper/randomFrom'
import { runnerName } from '@/patterns/cyberpunk/runners/names'
import type { Generated } from '@/patterns/types'
import { fashionAttributePair } from './fashion'

const personalityTraits = runnerTraits.filter(
  (entry) => entry.type === 'inner' && entry.tags.includes('character'),
)

export function designers(options: GenerationOptions = {}): Generated {
  const alias = runnerName(options)
  const attributes = fashionAttributePair()
  const job = randomFrom(designerJobs)
  const faction = randomFrom(designerFactions)
  const personalities = personalityTraits.filter((entry) => isEntryAvailable(entry, options))
  const details = [`${job} · ${faction}`]
  if (personalities.length) {
    details.push(capitalize(getName(randomFrom(personalities), options.flavor)))
  }
  details.push(randomFrom(designerTwists))

  return {
    primary: alias,
    secondary: attributes,
    details: details.join('\n'),
  }
}
