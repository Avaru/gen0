import { progSongPlurals, progSongWords } from '@/data/prog-songs'
import { p } from '@/helper/prob'
import { randomFrom } from '@/helper/randomFrom'
import { randomByWeight } from '@/helper/weightedRandomFrom'
import type { Generated } from '@/patterns/types'

function endingPhrase(noun: string, adjective = ''): string {
  const modifier = adjective ? `${adjective} ` : ''
  const plural = progSongPlurals[noun]
  if (!plural) return `${modifier}${noun}`
  return p() ? `the ${modifier}${noun}` : `${modifier}${plural}`
}

const songPatterns = [
  {
    weight: 30,
    generate: () => {
      const subject = randomFrom(progSongWords.subjects)
      const prefix = randomFrom(subject === 'History' ? ['', 'The ', 'A Brief '] : ['', 'The '])
      return `${prefix}${subject} of ${endingPhrase(randomFrom(progSongWords.ofEndings))}`
    },
  },
  {
    weight: 30,
    generate: () =>
      `${randomFrom(progSongWords.actionOpenings)} ${endingPhrase(randomFrom(progSongWords.actionEndings))}`,
  },
  {
    weight: 30,
    generate: () => {
      const prefix = p() ? 'No ' : ''
      const subject = randomFrom(progSongWords.subjects)
      const connector = randomFrom(progSongWords.connectors)
      const determiner = p(0.2) ? `${randomFrom(progSongWords.determiners)} ` : ''
      const ending = randomFrom(progSongWords.innerEndings)
      return `${prefix}${subject} ${connector} ${determiner}${ending}`
    },
  },
  {
    weight: 10,
    generate: () => {
      const adjective = randomFrom(progSongWords.adjectives)
      const subject = randomFrom(progSongWords.subjects)
      const part = randomFrom(progSongWords.partLabels)
      const ending = randomFrom(progSongWords.ofEndings)
      const subtitleAdjective = p() ? randomFrom(progSongWords.adjectives) : ''
      const subtitleSubject = randomFrom(progSongWords.subjects)
      const subtitleEnding = endingPhrase(subtitleSubject, subtitleAdjective)
      return `${adjective} ${subject} ${part}: ${ending} of ${subtitleEnding}`
    },
  },
]

export function progSongs(): Generated {
  return { primary: randomByWeight(songPatterns).generate() }
}
