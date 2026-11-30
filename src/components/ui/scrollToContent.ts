export function scrollToContent(
  element: HTMLElement | undefined,
  block: ScrollLogicalPosition = 'start',
  instant = false,
) {
  element?.scrollIntoView({
    block,
    behavior:
      instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
  })
}
