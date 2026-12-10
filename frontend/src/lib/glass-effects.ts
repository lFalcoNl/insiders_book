const GLASS = '.glass'
const CONTENT = '[data-glass-content]'
const SAMPLE_POINTS = [0.15, 0.5, 0.85]

const setGlow = (glass: HTMLElement, x: number, y: number) => {
  glass.style.setProperty('--mx', `${x}px`)
  glass.style.setProperty('--my', `${y}px`)
}

const closestGlass = (target: EventTarget | null) =>
  (target as Element | null)?.closest?.<HTMLElement>(GLASS) ?? null

const trackPointerGlow = () => {
  document.addEventListener('pointermove', (event) => {
    const glass = closestGlass(event.target)
    if (!glass) return
    const rect = glass.getBoundingClientRect()
    glass.dataset.glow = 'on'
    setGlow(glass, event.clientX - rect.left, event.clientY - rect.top)
  })

  document.addEventListener('pointerout', (event) => {
    const glass = closestGlass(event.target)
    if (!glass || glass.contains(event.relatedTarget as Node | null)) return
    const active = glass.querySelector<HTMLElement>('[aria-checked="true"]')
    if (active) {
      const rect = glass.getBoundingClientRect()
      const target = active.getBoundingClientRect()
      setGlow(
        glass,
        target.left - rect.left + target.width / 2,
        target.top - rect.top + target.height / 2,
      )
    }
    glass.dataset.glow = 'off'
  })
}

const adaptGlassToContent = () => {
  let frame = 0

  const update = () => {
    frame = 0
    document.querySelectorAll<HTMLElement>(GLASS).forEach((glass) => {
      const rect = glass.getBoundingClientRect()
      const y = rect.top + rect.height / 2
      const isOverContent = SAMPLE_POINTS.some((share) =>
        document
          .elementsFromPoint(rect.left + rect.width * share, y)
          .some((element) => !glass.contains(element) && element.matches(CONTENT)),
      )
      glass.dataset.over = isOverContent ? 'content' : 'clear'
    })
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update)
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  new ResizeObserver(schedule).observe(document.body)
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true })
}

export const setupGlassEffects = () => {
  trackPointerGlow()
  adaptGlassToContent()
}
