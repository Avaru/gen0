import { afterEach, expect, it, vi } from 'vitest'
import { progSongWords } from '@/data/prog-songs'
import { progSongs } from '@/patterns/nothingness/progSongs'

afterEach(() => vi.restoreAllMocks())

const {
  subjects,
  ofEndings,
  actionOpenings,
  actionEndings,
  connectors,
  determiners,
  innerEndings,
  adjectives,
  partLabels,
} = progSongWords
const drawFor = (words: string[], word: string) => (words.indexOf(word) + 0.5) / words.length

it.each([
  [
    'The Machinery of Grief',
    [0, drawFor(subjects, 'Machinery'), 0.75, drawFor(ofEndings, 'Grief')],
  ],
  [
    'All Things End in Silence',
    [0.5, drawFor(actionOpenings, 'All Things End in'), drawFor(actionEndings, 'Silence')],
  ],
  [
    'The Absence of Becoming',
    [0, drawFor(subjects, 'Absence'), 0.75, drawFor(ofEndings, 'Becoming')],
  ],
  [
    'Devoured by the Infinite',
    [0.5, drawFor(actionOpenings, 'Devoured by'), drawFor(actionEndings, 'the Infinite')],
  ],
  [
    'Gates of Singularities',
    [0.5, drawFor(actionOpenings, 'Gates of'), drawFor(actionEndings, 'Singularity'), 0.5],
  ],
  [
    'Gates of Flowers',
    [0.5, drawFor(actionOpenings, 'Gates of'), drawFor(actionEndings, 'Flowers')],
  ],
  [
    'No God Beneath the Skin',
    [
      0.899,
      0,
      drawFor(subjects, 'God'),
      drawFor(connectors, 'Beneath'),
      0.199,
      drawFor(determiners, 'the'),
      drawFor(innerEndings, 'Skin'),
    ],
  ],
  [
    'No God Beneath Skin',
    [
      0.899,
      0,
      drawFor(subjects, 'God'),
      drawFor(connectors, 'Beneath'),
      0.2,
      drawFor(innerEndings, 'Skin'),
    ],
  ],
  [
    'A Brief History of Nothing',
    [0, drawFor(subjects, 'History'), 0.99, drawFor(ofEndings, 'Nothing')],
  ],
  [
    'The Lattice of the Singularity',
    [0, drawFor(subjects, 'Lattice'), 0.75, drawFor(ofEndings, 'Singularity'), 0.499],
  ],
  [
    'Fractal Symmetry Part IV: Collapse of Absolute Recursion',
    [
      0.9,
      drawFor(adjectives, 'Fractal'),
      drawFor(subjects, 'Symmetry'),
      drawFor(partLabels, 'Part IV'),
      drawFor(ofEndings, 'Collapse'),
      0.499,
      drawFor(adjectives, 'Absolute'),
      drawFor(subjects, 'Recursion'),
    ],
  ],
  [
    'Haunting Axiom Pt.7: Decoherence of Geometry',
    [
      0.99,
      drawFor(adjectives, 'Haunting'),
      drawFor(subjects, 'Axiom'),
      drawFor(partLabels, 'Pt.7'),
      drawFor(ofEndings, 'Decoherence'),
      0.5,
      drawFor(subjects, 'Geometry'),
    ],
  ],
  [
    'Fractal Symmetry Part IV: Silence of the Absolute Epitaph',
    [
      0.9,
      drawFor(adjectives, 'Fractal'),
      drawFor(subjects, 'Symmetry'),
      drawFor(partLabels, 'Part IV'),
      drawFor(ofEndings, 'Silence'),
      0.499,
      drawFor(adjectives, 'Absolute'),
      drawFor(subjects, 'Epitaph'),
      0.499,
    ],
  ],
  [
    'Fractal Symmetry Part IV: Silence of Epitaphs',
    [
      0.9,
      drawFor(adjectives, 'Fractal'),
      drawFor(subjects, 'Symmetry'),
      drawFor(partLabels, 'Part IV'),
      drawFor(ofEndings, 'Silence'),
      0.5,
      drawFor(subjects, 'Epitaph'),
      0.5,
    ],
  ],
])('can generate “%s”', (title, draws) => {
  const random = vi.spyOn(Math, 'random')
  draws.forEach((draw) => random.mockReturnValueOnce(draw))
  expect(progSongs()).toEqual({ primary: title })
})
