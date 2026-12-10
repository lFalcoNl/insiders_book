import { flushSync } from 'react-dom'
import { create } from 'zustand'
import { uk } from './uk'

export type Locale = 'en' | 'uk'

const STORAGE_KEY = 'locale'

const readLocale = (): Locale => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'uk') return saved
  } catch {
    return 'en'
  }
  return navigator.language.toLowerCase().startsWith('uk') ? 'uk' : 'en'
}

type LocaleState = {
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: readLocale(),
  setLocale: (locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      return
    } finally {
      const apply = () => {
        document.documentElement.lang = locale
        flushSync(() => set({ locale }))
      }
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (document.startViewTransition && !reduceMotion) {
        document.startViewTransition(apply)
      } else {
        apply()
      }
    }
  },
}))

document.documentElement.lang = useLocaleStore.getState().locale

export const getLocale = () => useLocaleStore.getState().locale

export const t = (text: string, values?: Record<string, string | number>) => {
  const template = getLocale() === 'uk' ? (uk[text] ?? text) : text
  if (!values) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

const ukrainianForm = (count: number, [one, few, many]: [string, string, string]) => {
  const lastTwo = count % 100
  const last = count % 10
  if (lastTwo >= 11 && lastTwo <= 14) return many
  if (last === 1) return one
  if (last >= 2 && last <= 4) return few
  return many
}

export const countBooks = (count: number) =>
  getLocale() === 'uk'
    ? `${count} ${ukrainianForm(count, ['книга', 'книги', 'книг'])}`
    : `${count} ${count === 1 ? 'book' : 'books'}`
