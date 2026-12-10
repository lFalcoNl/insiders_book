import { AnimatePresence, motion } from 'motion/react'
import { forwardRef, useState, type InputHTMLAttributes } from 'react'
import { FieldMessage } from './FieldMessage'
import { AlertIcon, CheckIcon, EyeIcon, EyeOffIcon } from './Icons'

type FieldState = 'idle' | 'valid' | 'invalid'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: string
  valid?: boolean
  hideErrorText?: boolean
}

const StateMark = ({ state }: { state: FieldState }) => (
  <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center">
    <AnimatePresence initial={false} mode="wait">
      {state !== 'idle' && (
        <motion.span
          key={state}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.4 }}
          transition={{ type: 'spring', stiffness: 520, damping: 26 }}
          className={state === 'valid' ? 'text-success' : 'text-danger'}
        >
          {state === 'valid' ? <CheckIcon className="size-5" /> : <AlertIcon className="size-5" />}
        </motion.span>
      )}
    </AnimatePresence>
  </span>
)

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, valid, hideErrorText, id, type, className = '', ...props }, ref) => {
    const inputId = id ?? props.name
    const messageId = `${inputId}-message`
    const [isRevealed, setIsRevealed] = useState(false)
    const isPassword = type === 'password'
    const state: FieldState = error ? 'invalid' : valid ? 'valid' : 'idle'

    return (
      <div>
        <label
          htmlFor={inputId}
          className={`block rounded-group bg-surface px-4 pt-2 pb-1.5 transition-shadow focus-within:ring-2 ${
            error
              ? 'ring-2 ring-danger/50 focus-within:ring-danger/60'
              : 'focus-within:ring-accent/40'
          }`}
        >
          <span className="block text-[13px] leading-[18px] text-muted">{label}</span>
          <span className="flex items-center gap-2">
            <input
              ref={ref}
              id={inputId}
              type={isPassword && isRevealed ? 'text' : type}
              aria-invalid={Boolean(error)}
              aria-describedby={messageId}
              className={`min-w-0 flex-1 bg-transparent py-0.5 text-[17px] leading-[22px] text-label outline-none placeholder:text-muted/60 ${className}`}
              {...props}
            />
            <StateMark state={state} />
            {isPassword && (
              <button
                type="button"
                aria-label={isRevealed ? 'Hide password' : 'Show password'}
                aria-pressed={isRevealed}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setIsRevealed((current) => !current)}
                className="-my-2 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-label"
              >
                {isRevealed ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
              </button>
            )}
          </span>
        </label>
        <FieldMessage
          id={messageId}
          message={error && !hideErrorText ? error : hint}
          tone={error && !hideErrorText ? 'error' : 'hint'}
        />
      </div>
    )
  },
)
