import { useEffect, useState } from 'react'

export const useDelayedFlag = (flag: boolean, delayMs = 250) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!flag) return
    const timer = window.setTimeout(() => setIsVisible(true), delayMs)
    return () => {
      window.clearTimeout(timer)
      setIsVisible(false)
    }
  }, [flag, delayMs])

  return flag && isVisible
}
