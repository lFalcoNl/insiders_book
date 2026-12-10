import type { CSSProperties } from 'react'

const FEATHERS = 9
const FEATHER = 'M0 -14C-5 -16 -6 -30 -2 -38Q0 -42 2 -38C6 -30 5 -16 0 -14Z'

type FeatherLoaderProps = {
  size?: number
  label?: string
  className?: string
}

export const FeatherLoader = ({ size = 16, label, className = '' }: FeatherLoaderProps) => (
  <span
    role={label ? 'status' : undefined}
    aria-hidden={label ? undefined : true}
    className={`inline-flex shrink-0 ${className}`}
  >
    <svg width={size} height={size} viewBox="-42 -42 84 84" fill="currentColor">
      {Array.from({ length: FEATHERS }, (_, index) => (
        <path
          key={index}
          d={FEATHER}
          className="feather-loader__feather"
          transform={`rotate(${(360 / FEATHERS) * index})`}
          style={{ '--i': index, '--n': FEATHERS } as CSSProperties}
        />
      ))}
    </svg>
    {label && <span className="sr-only">{label}</span>}
  </span>
)
