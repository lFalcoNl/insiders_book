import { t } from '../../i18n'
import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

type CodeInputProps = {
  value: string
  length?: number
  invalid?: boolean
  disabled?: boolean
  onChange: (value: string) => void
}

export const CodeInput = ({
  value,
  length = 6,
  invalid = false,
  disabled = false,
  onChange,
}: CodeInputProps) => {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? '')

  const focusAt = (index: number) =>
    inputsRef.current[Math.max(0, Math.min(index, length - 1))]?.focus()

  useEffect(() => {
    if (!value && !disabled) inputsRef.current[0]?.focus()
  }, [value, disabled])

  const updateAt = (index: number, digit: string) => {
    const next = digits.slice()
    next[index] = digit
    onChange(next.join('').slice(0, length))
  }

  const handleInput = (index: number, raw: string) => {
    const typed = raw.replace(/\D/g, '')
    if (!typed) return
    if (typed.length > 1) {
      onChange((digits.slice(0, index).join('') + typed).slice(0, length))
      focusAt(index + typed.length)
      return
    }
    updateAt(index, typed)
    focusAt(index + 1)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (digits[index]) {
        updateAt(index, '')
      } else if (index > 0) {
        updateAt(index - 1, '')
        focusAt(index - 1)
      }
    }
    if (event.key === 'ArrowLeft') focusAt(index - 1)
    if (event.key === 'ArrowRight') focusAt(index + 1)
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    focusAt(pasted.length)
  }

  return (
    <div className="flex justify-between gap-2" role="group" aria-label={t('Confirmation code')}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          disabled={disabled}
          aria-label={t('Digit {number}', { number: index + 1 })}
          aria-invalid={invalid}
          onChange={(event) => handleInput(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          className={`aspect-square w-full min-w-0 rounded-md bg-surface text-center text-title-2 font-semibold text-label caret-accent transition-shadow outline-none focus:ring-2 disabled:opacity-40 ${
            invalid ? 'ring-2 ring-danger/50 focus:ring-danger/60' : 'focus:ring-accent/40'
          }`}
        />
      ))}
    </div>
  )
}
