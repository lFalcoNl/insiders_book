import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import Falcon from '../mascot/Falcon'
import ThemeToggle from '../ui/ThemeToggle'
import TypeWriter from '../ui/TypeWriter'

type FalconMode = 'idle' | 'email' | 'password'

type AuthCardProps = {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

const TITLE_DELAY = 300
const TITLE_SPEED = 45
const SUBTITLE_SPEED = 25

const modeForElement = (element: Element | null): FalconMode => {
  if (!(element instanceof HTMLInputElement)) return 'idle'
  if (element.type === 'password') return 'password'
  return element.name === 'email' ? 'email' : 'idle'
}

export const AuthCard = ({ title, subtitle, footer, children }: AuthCardProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [mode, setMode] = useState<FalconMode>('idle')
  const [progress, setProgress] = useState(0)

  const handleInput = (event: FormEvent<HTMLElement>) => {
    const field = event.target as HTMLInputElement
    if (field.name === 'email') setProgress(field.value.length)
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-2 px-4 pt-20 pb-12 font-sans">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div
        className="flex w-full max-w-100 flex-col"
        onFocusCapture={(event) => setMode(modeForElement(event.target))}
        onClickCapture={() =>
          requestAnimationFrame(() => setMode(modeForElement(document.activeElement)))
        }
        onBlurCapture={() => setMode('idle')}
        onInputCapture={handleInput}
      >
        <div className="self-center">
          <Falcon mode={mode} progress={progress} lookAt={titleRef} />
        </div>
        <h1
          ref={titleRef}
          className="text-center text-[34px] leading-[41px] font-bold tracking-tight"
        >
          <TypeWriter text={title} delay={TITLE_DELAY} />
        </h1>
        <p className="mt-1 mb-7 text-center text-[15px] leading-5 text-muted">
          <TypeWriter
            text={subtitle}
            delay={TITLE_DELAY + title.length * TITLE_SPEED + 150}
            speed={SUBTITLE_SPEED}
          />
        </p>
        {children}
      </div>
      <p className="mt-2 text-[15px] text-muted [&_a]:inline-block [&_a]:py-3 [&_a]:font-semibold [&_a]:text-accent">
        {footer}
      </p>
    </main>
  )
}
