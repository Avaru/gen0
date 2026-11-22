import type { GenerationOptions } from '@/generator/options'
import { mixed } from '@/patterns/cyberpunk/nationality/mixed'
import type { Generated } from '@/patterns/types'
import { fashionAttributePair } from './fashion'

export function sparkleName(options: GenerationOptions): Generated {
  const { secondary: occupation, ...person } = mixed(options)
  return {
    ...person,
    occupation,
    fashionAttributes: fashionAttributePair(),
  }
}
