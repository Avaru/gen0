import type { Archetype } from '@/data/characters/types'
import type { FashionAttribute } from '@/data/fashion'
import type { MothershipClass } from '@/data/mothership-classes'
import type { MothershipShip } from './mothership/ships'

export interface GeneratedAttributes {
  archetypeId?: Archetype['id']
  angle?: string
  age?: string
  occupation?: string
  appearance?: string
  details?: string
  secondary?: string
  rating?: number
}
export interface Generated extends GeneratedAttributes {
  primary: string
  pronouns?: string
  fashionAttributes?: readonly [FashionAttribute] | readonly [FashionAttribute, FashionAttribute]
  mothershipClass?: MothershipClass
  mothershipShip?: MothershipShip
}
