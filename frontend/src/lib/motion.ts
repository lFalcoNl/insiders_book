import type { Transition } from 'motion/react'

export const liquidSpring: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 30,
}

const pressSpring: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
}

export const glassPress = {
  whileTap: { scaleX: 1.04, scaleY: 0.98 },
  transition: { type: 'spring', stiffness: 420, damping: 34 } as Transition,
}

export const contentPress = {
  whileTap: { scale: 0.88 },
  transition: pressSpring,
}

export const pageEnter = {
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: liquidSpring,
}

export const listItemEnter = (index: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { ...liquidSpring, delay: Math.min(index, 12) * 0.045 },
})

export const fadeSlideIn = {
  initial: { opacity: 0, y: -6 },
  animate: { opacity: 1, y: 0 },
  transition: liquidSpring,
}
