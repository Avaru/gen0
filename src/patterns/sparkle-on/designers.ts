import { isEntryAvailable } from '@/builders/availability'
import { GENUS } from '@/builders/types'
import { runnerTraits } from '@/data/runner-traits'
import { designerFactions, designerJobs, designerTwists } from '@/data/sparkle-on-designers'
import { getName } from '@/generator/names'
import type { GenerationOptions } from '@/generator/options'
import { capitalize } from '@/helper/capitalize'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'
import { availableNameTraditions } from '@/patterns/cyberpunk/nationality/availability'
import { nationalName } from '@/patterns/cyberpunk/nationality/nameParts'
import { runnerName } from '@/patterns/cyberpunk/runners/names'
import type { Generated } from '@/patterns/types'
import { fashionAttributePair, pickFashionTags } from './fashion'

const personalityTraits = runnerTraits.filter(
  (entry) => entry.type === 'inner' && entry.tags.includes('character'),
)

function designerName(options: GenerationOptions): string {
  if (p(1 / 3)) {
    const traditions = availableNameTraditions(
      ['us-american', 'british', 'french'],
      GENUS.F,
      options,
    )
    if (traditions.length) return nationalName(randomFrom(traditions), GENUS.F, undefined, options)
  }
  return runnerName(options)
}

export function designers(options: GenerationOptions = {}): Generated {
  const name = designerName(options)
  const attributes = fashionAttributePair()
  const job = randomFrom(designerJobs)
  const faction = randomFrom(designerFactions)
  const personalities = personalityTraits.filter((entry) => isEntryAvailable(entry, options))
  const profile: string[] = [faction, job]
  if (personalities.length) {
    profile.unshift(capitalize(getName(randomFrom(personalities), options.flavor)))
  }
  const twist = randomFrom(designerTwists)
  const tags = pickFashionTags()

  return {
    primary: name,
    fashionAttributes: attributes,
    details: [`Tags: ${tags.join(', ')}`, profile.join(' · '), twist].join('\n'),
  }
}
