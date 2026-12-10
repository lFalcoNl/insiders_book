import { forwardRef, type InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name

    return (
      <div>
        <label
          htmlFor={inputId}
          className={`block rounded-group bg-surface px-4 pt-2 pb-1.5 transition focus-within:ring-2 ${
            error
              ? 'ring-2 ring-danger/50 focus-within:ring-danger/60'
              : 'focus-within:ring-accent/40'
          }`}
        >
          <span className="block text-[13px] leading-[18px] text-muted">{label}</span>
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={`w-full bg-transparent py-0.5 text-[17px] leading-[22px] text-label outline-none placeholder:text-muted/60 ${className}`}
            {...props}
          />
        </label>
        {error ? (
          <p className="px-4 pt-1.5 text-[13px] leading-[18px] text-danger">{error}</p>
        ) : (
          hint && <p className="px-4 pt-1.5 text-[13px] leading-[18px] text-muted">{hint}</p>
        )}
      </div>
    )
  },
)
