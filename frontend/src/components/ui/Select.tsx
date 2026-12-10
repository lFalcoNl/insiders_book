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
        className="block rounded-group bg-surface px-4 pt-2 pb-1.5 transition focus-within:ring-2 focus-within:ring-accent/40"
      >
        <span className="block text-[13px] leading-[18px] text-muted">{label}</span>
        <select
          ref={ref}
          id={selectId}
          className="w-full bg-transparent py-0.5 text-[17px] leading-[22px] text-label outline-none"
          {...props}
        >
          {children}
        </select>
      </label>
    )
  },
)
