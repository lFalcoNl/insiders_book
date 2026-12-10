import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { t, useLocaleStore, type Locale } from '../../i18n'
import { glassPress } from '../../lib/motion'
import LiquidThumb from './LiquidThumb'

const OPTIONS: { value: Locale; short: string; label: string }[] = [
  { value: 'uk', short: 'UA', label: 'Ukrainian' },
  { value: 'en', short: 'EN', label: 'English' },
]

export const LanguageToggle = () => {
  const locale = useLocaleStore((state) => state.locale)
  const setLocale = useLocaleStore((state) => state.setLocale)
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const handleSelect = (value: Locale) => {
    if (value === locale) {
      setIsOpen((open) => !open)
      return
    }

    setLocale(value)
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setIsOpen(false), 450)
  }

  return (
    <div
      ref={rootRef}
      className="theme-toggle glass"
      data-open={isOpen}
      role="radiogroup"
      aria-label={t('Language')}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          setIsOpen(false)
        }
      }}
    >
      {OPTIONS.map(({ value, short, label }) => {
        const isActive = locale === value

        return (
          <motion.button
            key={value}
            className={
              isActive
                ? 'theme-toggle__button theme-toggle__button--active'
                : 'theme-toggle__button'
            }
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            title={label}
            onClick={() => handleSelect(value)}
            {...glassPress}
          >
            {isActive && <LiquidThumb className="theme-toggle__thumb" layoutId="language-thumb" />}
            <span className="theme-toggle__text">{short}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
