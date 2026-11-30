import type { InjectionKey, Ref } from 'vue'

/** Themes define appearance independently of content flavors. */
export const themes = [
  'cyberpunk',
  'never-midnight',
  'mothership',
  'sparkle-on',
  'nothingness',
] as const
export type Theme = (typeof themes)[number]
export const themeKey: InjectionKey<Readonly<Ref<Theme>>> = Symbol('theme')

interface ThemeStyles {
  load: () => Promise<unknown>
  fonts: string
}

const themeStyles: Partial<Record<Theme, ThemeStyles>> = {
  mothership: {
    load: () => import('./mothership.css'),
    fonts: 'Play:wght@400;700&family=Press+Start+2P&family=Sixtyfour',
  },
  'never-midnight': __NEVER_MIDNIGHT__
    ? {
        load: () => import('./never-midnight.css'),
        fonts: 'Anton&family=Archivo+Black&family=Rubik+Mono+One&family=Special+Elite',
      }
    : undefined,
  'sparkle-on': __SPARKLE_ON__
    ? {
        load: () => import('./sparkle-on.css'),
        fonts:
          'Barlow:wght@600;700&family=Barlow+Semi+Condensed:wght@400;600;700&family=Bodoni+Moda:ital,opsz,wght@1,6..96,600&family=Orbitron:wght@600;800',
      }
    : undefined,
  nothingness: __NOTHINGNESS__
    ? {
        load: () => import('./nothingness.css'),
        fonts: 'Inter:wght@200&family=Mrs+Saint+Delafield',
      }
    : undefined,
}

export function loadTheme(theme: Theme) {
  const styles = themeStyles[theme]
  if (!styles) return

  // Keep optional font requests independent of the stylesheet needed to open the route.
  const fontLinkId = `theme-fonts-${theme}`
  if (!document.getElementById(fontLinkId)) {
    const link = document.createElement('link')
    link.id = fontLinkId
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${styles.fonts}&display=swap`
    document.head.append(link)
  }
  return styles.load()
}
