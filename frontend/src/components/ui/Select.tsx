import { forwardRef, type SelectHTMLAttributes } from 'react'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, id, children, ...props }, ref) => {
    const selectId = id ?? props.name

    return (
      <label
        htmlFor={selectId}
        className="flex min-h-control-lg flex-col justify-center rounded-md bg-surface px-4 transition focus-within:ring-2 focus-within:ring-accent/40"
      >
        <span className="block text-footnote leading-[18px] text-muted">{label}</span>
        <select
          ref={ref}
          id={selectId}
          className="w-full bg-transparent py-0 text-body leading-[22px] text-label outline-none"
          {...props}
        >
          {children}
        </select>
      </label>
    )
  },
)
