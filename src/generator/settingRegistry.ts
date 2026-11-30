import { neverMidnightCategories } from './definitions/never-midnight'
import { cyberpunkCategories } from './definitions/cyberpunk'
import { mothershipCategories } from './definitions/mothership'
import { sparkleOnCategories } from './definitions/sparkle-on'
import { nothingnessCategories } from './definitions/nothingness'
import { cyberpunkFlavors, type Flavor } from './options'
import type { Category } from './categoryTypes'
import type { Theme } from '@/styles/themes'

export interface SettingDefinition {
  id: string
  label: string
  caption: string
  theme: Theme
  flavors: readonly { id: Flavor; label: string }[]
  defaultFlavor?: Flavor
  defaultCategory: string
  categories: readonly Category[]
  characterSheet?: { label: string; path: string }
}

export const neverMidnightEnabled = __NEVER_MIDNIGHT__
export const sparkleOnEnabled = __SPARKLE_ON__
export const nothingnessEnabled = __NOTHINGNESS__

const cyberpunkSetting = {
  id: 'cyberpunk',
  label: 'Cyberpunk',
  caption: 'Cyberpunk name generator',
  theme: 'cyberpunk',
  flavors: cyberpunkFlavors,
  defaultFlavor: 'cyberpunk',
  defaultCategory: 'runners',
  categories: cyberpunkCategories,
  characterSheet: { label: 'Char sheet', path: '/chars/cbrpnk' },
} as const satisfies SettingDefinition

const neverMidnightSetting = {
  id: 'never-midnight',
  label: 'Never Midnight',
  caption: 'Never Midnight\nName generator',
  theme: 'never-midnight',
  flavors: [],
  defaultCategory: 'german',
  categories: neverMidnightCategories,
  characterSheet: { label: 'Student sheet', path: '/chars/never-midnight' },
} as const satisfies SettingDefinition

const mothershipSetting = {
  id: 'mothership',
  label: 'Mothership',
  caption: 'Mothership\nName generator',
  theme: 'mothership',
  flavors: [],
  defaultCategory: 'generic',
  categories: mothershipCategories,
  characterSheet: { label: 'Char sheet', path: '/chars/mothership' },
} as const satisfies SettingDefinition

const sparkleOnSetting = {
  id: 'sparkle-on',
  label: 'Sparkle On',
  caption: 'Name generator',
  theme: 'sparkle-on',
  flavors: [],
  defaultCategory: 'designers',
  categories: sparkleOnCategories,
} as const satisfies SettingDefinition

const nothingnessSetting = {
  id: 'nothingness',
  label: 'Nothingness',
  caption: 'Nothingness and Puppies',
  theme: 'nothingness',
  flavors: [],
  defaultCategory: 'prog-songs',
  categories: nothingnessCategories,
} as const satisfies SettingDefinition

export type SettingId =
  | typeof cyberpunkSetting.id
  | typeof neverMidnightSetting.id
  | typeof mothershipSetting.id
  | typeof sparkleOnSetting.id
  | typeof nothingnessSetting.id

export const settings = [
  cyberpunkSetting,
  mothershipSetting,
  ...(neverMidnightEnabled ? [neverMidnightSetting] : []),
  ...(sparkleOnEnabled ? [sparkleOnSetting] : []),
  ...(nothingnessEnabled ? [nothingnessSetting] : []),
]

export function getSetting(id?: unknown): SettingDefinition {
  return settings.find((setting) => setting.id === id) ?? cyberpunkSetting
}
