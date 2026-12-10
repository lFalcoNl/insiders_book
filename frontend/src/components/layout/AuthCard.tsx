import { LanguageToggle } from '../ui/LanguageToggle'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Owl from '../mascot/Owl'
import ThemeToggle from '../ui/ThemeToggle'
import TypeWriter from '../ui/TypeWriter'

type OwlMode = 'idle' | 'email' | 'password' | 'caught'

type AuthCardProps = {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

const PEEK_AFTER_IDLE = 700
const TITLE_DELAY = 300
const TITLE_SPEED = 45
const SUBTITLE_SPEED = 25

const fieldFor = (element: EventTarget | Element | null): Element | null => {
  if (!(element instanceof Element)) return null
  if (element instanceof HTMLInputElement) return element
  return element.closest('label')?.querySelector('input') ?? element
}

const modeForElement = (element: Element | null): OwlMode => {
  if (!(element instanceof HTMLInputElement)) return 'idle'
  if (element.name.toLowerCase().includes('password')) {
    return element.type === 'password' ? 'password' : 'caught'
  }
  return element.name === 'email' ? 'email' : 'idle'
}

export const AuthCard = ({ title, subtitle, footer, children }: AuthCardProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [mode, setMode] = useState<OwlMode>('idle')
  const [progress, setProgress] = useState(0)
  const [peekTick, setPeekTick] = useState(0)

  const peekTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(peekTimer.current), [])

  const handleInput = (event: FormEvent<HTMLElement>) => {
    const field = event.target as HTMLInputElement
    if (field.name === 'email') setProgress(field.value.length)
    if (field.type === 'password') {
      window.clearTimeout(peekTimer.current)
      peekTimer.current = window.setTimeout(() => setPeekTick((tick) => tick + 1), PEEK_AFTER_IDLE)
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-2 px-4 pt-20 pb-12 font-sans">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <div
        className="flex w-full max-w-100 flex-col"
        onMouseDownCapture={(event) => {
          if (event.target instanceof Element && event.target.closest('label button')) {
            event.preventDefault()
          }
        }}
        onFocusCapture={(event) => setMode(modeForElement(fieldFor(event.target)))}
        onClickCapture={(event) => {
          const target = event.target
          const revealedField =
            target instanceof Element && target.closest('label button') ? fieldFor(target) : null
          window.clearTimeout(peekTimer.current)
          requestAnimationFrame(() =>
            setMode(modeForElement(revealedField ?? document.activeElement)),
          )
        }}
        onBlurCapture={(event) => {
          if (
            !event.relatedTarget &&
            (!document.hasFocus() || document.activeElement === event.target)
          ) {
            return
          }
          setMode(modeForElement(fieldFor(event.relatedTarget)))
        }}
        onInputCapture={handleInput}
      >
        <div className="self-center">
          <Owl mode={mode} progress={progress} peekTick={peekTick} lookAt={titleRef} />
        </div>
        <h1
          ref={titleRef}
          className="text-center text-large-title leading-[41px] font-bold tracking-tight"
        >
          <TypeWriter text={title} delay={TITLE_DELAY} />
        </h1>
        <p className="mt-1 mb-7 text-center text-subhead leading-5 text-muted">
          <TypeWriter
            text={subtitle}
            delay={TITLE_DELAY + title.length * TITLE_SPEED + 150}
            speed={SUBTITLE_SPEED}
          />
        </p>
        {children}
      </div>
      <p className="mt-2 text-subhead text-muted [&_a]:py-3">{footer}</p>
    </main>
  )
}
