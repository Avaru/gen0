import { lifeEvent } from '@/patterns/nothingness/lifeEvent'
import { progSongs } from '@/patterns/nothingness/progSongs'
import type { Category } from '../categoryTypes'

export const nothingnessCategories: Category[] = __NOTHINGNESS__
  ? [
      { id: 'prog-songs', label: 'Songs', group: 'Entertainment', generate: progSongs },
      { id: 'life', label: 'Life', group: 'Life', generate: lifeEvent },
    ]
  : []
