import { useAnimate } from 'motion/react'

export const useShake = <T extends Element>() => {
  const [scope, animate] = useAnimate<T>()

  const shake = () => {
    if (scope.current) {
      animate(scope.current, { x: [0, -9, 8, -6, 4, 0] }, { duration: 0.42, ease: 'easeOut' })
    }
  }

  return [scope, shake] as const
}
