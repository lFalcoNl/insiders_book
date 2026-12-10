import { useCallback, useEffect, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { animate, useReducedMotion } from 'motion/react'

type FalconProps = {
  mode: 'idle' | 'email' | 'password'
  progress: number
  lookAt?: RefObject<HTMLElement | null>
}

type FeatherKind = 'long' | 'blunt' | 'short'
type FeatherSpec = { x: number; y: number; angle: number; sx: number; sy: number }

type LayerProps = {
  feathers: FeatherSpec[]
  kind: FeatherKind
  fill: string
  shadow?: string
  rachis: string
  stripe?: string
  tip?: string
  amplitude: number
  phase: number
}

type Pose = { arm: number; hand: number; fan: number }
type PoseKey = keyof Pose

const POSE_KEYS: PoseKey[] = ['arm', 'hand', 'fan']
const REST: Pose = { arm: 0, hand: 0, fan: 0 }
const FOLDED: Pose = { arm: -50, hand: -75, fan: -1.2 }
const HIDE: Pose = { arm: 50, hand: 30, fan: 0.2 }
const UPSTROKE: Pose = { arm: 16, hand: 24, fan: -0.7 }
const DOWNSTROKE: Pose = { arm: -26, hand: -16, fan: 1 }
const FLUTTER: Pose[] = [
  { arm: 8, hand: 12, fan: -0.3 },
  { arm: -10, hand: -8, fan: 0.5 },
  { arm: 3, hand: 5, fan: -0.1 },
  REST,
]
const FLAP: Pose[] = [UPSTROKE, DOWNSTROKE, { arm: 6, hand: 10, fan: -0.2 }, REST]

const SPRINGS: Record<PoseKey, { stiffness: number; damping: number }> = {
  arm: { stiffness: 260, damping: 18 },
  hand: { stiffness: 190, damping: 15 },
  fan: { stiffness: 150, damping: 15 },
}

const MAX_LOOK = 6
const TEXT_LOOK = 4.5
const GLANCE_MS = 2200

const lerp = (from: number, to: number, t: number) => from + (to - from) * t

function along(
  from: [number, number],
  to: [number, number],
  angles: number[],
  lengths: number[],
  widths: number[],
): FeatherSpec[] {
  return angles.map((angle, index) => {
    const t = angles.length === 1 ? 0 : index / (angles.length - 1)
    return {
      x: lerp(from[0], to[0], t),
      y: lerp(from[1], to[1], t),
      angle,
      sy: lengths[index],
      sx: widths[index],
    }
  })
}

const SECONDARIES = along(
  [166, 223],
  [130, 175],
  [-132, -128, -124, -120, -116, -112],
  [0.62, 0.68, 0.72, 0.74, 0.72, 0.66],
  [1, 1.05, 1.05, 1, 0.98, 0.95],
)
const SECONDARY_COVERTS = along(
  [172, 207],
  [142, 169],
  [-128, -124, -120, -116, -112],
  [0.8, 0.82, 0.84, 0.82, 0.78],
  [1.1, 1.1, 1.1, 1.05, 1],
)
const PRIMARIES = along(
  [136, 162],
  [104, 137],
  [-100, -90, -80, -70, -60, -52],
  [0.72, 0.78, 0.84, 0.88, 0.84, 0.76],
  [0.95, 1, 1.05, 1.05, 1, 0.92],
)
const PRIMARY_COVERTS = along(
  [134, 160],
  [106, 138],
  [-100, -90, -80, -70, -60, -52],
  [0.34, 0.36, 0.4, 0.42, 0.4, 0.36],
  [0.9, 0.9, 0.95, 0.95, 0.9, 0.85],
)

const CHEVRON_ROWS = [
  { y: 236, xs: [226, 254] },
  { y: 256, xs: [212, 240, 268] },
  { y: 276, xs: [226, 254] },
  { y: 296, xs: [212, 240, 268] },
]

const HOOD_SCALLOPS = [62, 80, 98, 116].flatMap((y, row) =>
  Array.from({ length: 7 }, (_, index) => ({ x: 180 + index * 20 + (row % 2) * 10, y })),
)

function Layer({
  feathers,
  kind,
  fill,
  shadow,
  rachis,
  stripe,
  tip,
  amplitude,
  phase,
}: LayerProps) {
  const mean = feathers.reduce((sum, feather) => sum + feather.angle, 0) / feathers.length

  const render = (isShadow: boolean) =>
    feathers.map((feather, index) => {
      const style = {
        '--ox': `${feather.x}px`,
        '--oy': `${feather.y}px`,
        '--amp': `${(amplitude * (0.7 + (0.6 * Math.abs(feather.angle - mean)) / 30)).toFixed(2)}deg`,
        '--delay': `${-(phase + index * 0.32).toFixed(2)}s`,
        '--k': ((feather.angle - mean) / 2).toFixed(2),
      } as CSSProperties

      return (
        <g key={`${feather.angle}-${feather.x}`} className="falcon__feather" style={style}>
          <g className="falcon__fan">
            <g
              transform={`translate(${feather.x} ${feather.y}) rotate(${feather.angle}) scale(${feather.sx} ${feather.sy})`}
            >
              <use
                href={`#falcon-${kind}`}
                fill={isShadow ? shadow : fill}
                stroke={isShadow ? 'none' : '#34495F'}
                strokeWidth={isShadow ? 0 : 1.4}
                strokeLinejoin="round"
              />
              {!isShadow && tip && <use href={`#falcon-${kind}-tip`} fill={tip} />}
              {!isShadow && <use href={`#falcon-${kind}-rachis`} stroke={rachis} />}
              {!isShadow && stripe && <use href="#falcon-stripe" fill={stripe} />}
            </g>
          </g>
        </g>
      )
    })

  return (
    <>
      {shadow && <g transform="translate(4 6)">{render(true)}</g>}
      {render(false)}
    </>
  )
}

const SHOULDER_SCALLOPS = [
  [160, 204],
  [176, 202],
  [152, 218],
  [168, 216],
  [184, 214],
  [162, 230],
  [178, 228],
]

function Wing({ phase }: { phase: number }) {
  return (
    <g className="falcon__arm">
      <g className="falcon__idle" style={{ '--sway-delay': `${-phase}s` } as CSSProperties}>
        <Layer
          feathers={SECONDARIES}
          kind="blunt"
          fill="#8FA6BF"
          shadow="#3E5570"
          rachis="#4F6B8A"
          stripe="#4F6B8A"
          tip="#6F88A4"
          amplitude={1.2}
          phase={phase}
        />

        <g className="falcon__hand">
          <Layer
            feathers={PRIMARIES}
            kind="long"
            fill="#4F6B8A"
            shadow="#3E5570"
            rachis="#3E5570"
            stripe="#8FA6BF"
            amplitude={1.9}
            phase={phase + 0.4}
          />
          <Layer
            feathers={PRIMARY_COVERTS}
            kind="long"
            fill="#4F6B8A"
            rachis="#3E5570"
            amplitude={1.1}
            phase={phase + 0.8}
          />
          <path
            d="M143 154C133 143 121 134 110 132C100 132 96 142 103 149C112 156 121 166 128 170C136 170 143 163 143 154Z"
            fill="#3E5570"
            transform="translate(2 4)"
          />
          <path
            d="M143 154C133 143 121 134 110 132C100 132 96 142 103 149C112 156 121 166 128 170C136 170 143 163 143 154Z"
            fill="#4F6B8A"
          />
        </g>

        <Layer
          feathers={SECONDARY_COVERTS}
          kind="short"
          fill="#4F6B8A"
          rachis="#3E5570"
          amplitude={0.8}
          phase={phase + 1.1}
        />

        <circle cx="137" cy="164" r="11" fill="#3E5570" />
        <circle cx="136" cy="162" r="11" fill="#4F6B8A" />
        <path
          d="M188 206C174 190 160 173 144 156C138 150 126 156 128 168C142 186 152 204 168 222C176 228 187 218 188 206Z"
          fill="#3E5570"
          transform="translate(3 5)"
        />
        <path
          d="M188 206C174 190 160 173 144 156C138 150 126 156 128 168C142 186 152 204 168 222C176 228 187 218 188 206Z"
          fill="#4F6B8A"
        />
        <ellipse cx="162" cy="185" rx="20" ry="3.5" fill="#8FA6BF" transform="rotate(51 162 185)" />
        <ellipse cx="174" cy="217" rx="28" ry="24" fill="#3E5570" transform="rotate(-20 174 217)" />
        <ellipse cx="172" cy="213" rx="28" ry="24" fill="#4F6B8A" transform="rotate(-20 172 213)" />
        <g fill="#6F88A4" opacity="0.7">
          {SHOULDER_SCALLOPS.map(([x, y]) => (
            <use key={`${x}-${y}`} href="#falcon-scallop" x={x} y={y} />
          ))}
        </g>
      </g>
    </g>
  )
}

function Foot({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 318)`}>
      {[-11, 0, 11].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0) rotate(${dx * 0.9})`}>
          <rect x="-5" y="2" width="10" height="20" rx="5" fill="#E6A800" />
          <rect x="-5" y="0" width="10" height="19" rx="5" fill="#FFC21A" />
          <path d="M-3 7H3M-3 12H3" stroke="#E6A800" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-3.5 18Q0 28 4.5 21Q2 22 -3.5 18Z" fill="#1E2228" />
        </g>
      ))}
    </g>
  )
}

function Eye({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy="118" r="27" fill="#14181D" />
      <g className="falcon__eye">
        <circle cx={cx} cy="118" r="24" fill="#FFC21A" />
        <circle
          cx={cx}
          cy="118"
          r="20"
          fill="none"
          stroke="#E6A800"
          strokeWidth="1.5"
          opacity="0.6"
        />
        <g className="falcon__iris">
          <circle cx={cx} cy="118" r="15.5" fill="#1E2228" />
          <circle cx={cx - 5.5} cy="112.5" r="5.2" fill="#fff" />
          <circle cx={cx + 5.5} cy="123" r="2.6" fill="#fff" />
        </g>
      </g>
      <path
        className="falcon__lid"
        d={`M${cx - 18} 116Q${cx} 132 ${cx + 18} 116`}
        fill="none"
        stroke="#FFC21A"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </g>
  )
}

function Falcon({ mode, progress, lookAt }: FalconProps) {
  const reduceMotion = useReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  const poseRef = useRef<Pose>({ ...FOLDED })
  const controlsRef = useRef<Array<ReturnType<typeof animate>>>([])
  const modeRef = useRef(mode)
  const isFirstRef = useRef(true)
  const isBusyRef = useRef(false)
  const shutRef = useRef(0)

  const setVar = useCallback((name: string, value: number) => {
    svgRef.current?.style.setProperty(`--${name}`, String(value))
  }, [])

  const stopWings = useCallback(() => {
    controlsRef.current.forEach((controls) => controls.stop())
    controlsRef.current = []
  }, [])

  const moveTo = useCallback(
    (target: Pose) => {
      stopWings()

      if (reduceMotion) {
        POSE_KEYS.forEach((key) => {
          poseRef.current[key] = target[key]
          setVar(key, target[key])
        })
        return Promise.resolve()
      }

      const settled = {} as Record<PoseKey, Promise<void>>

      POSE_KEYS.forEach((key) => {
        settled[key] = new Promise<void>((resolve) => {
          controlsRef.current.push(
            animate(poseRef.current[key], target[key], {
              type: 'spring',
              ...SPRINGS[key],
              onUpdate: (value) => {
                poseRef.current[key] = value
                setVar(key, value)
              },
              onComplete: resolve,
            }),
          )
        })
      })

      return settled.arm
    },
    [reduceMotion, setVar, stopWings],
  )

  useEffect(() => {
    modeRef.current = mode
    isBusyRef.current = false

    const isPassword = mode === 'password'
    const delay = isFirstRef.current ? 250 : 0

    let shutting: ReturnType<typeof animate> | undefined

    const timer = window.setTimeout(() => {
      isFirstRef.current = false
      moveTo(isPassword ? HIDE : REST)
      shutting = animate(shutRef.current, isPassword ? 1 : 0, {
        duration: reduceMotion ? 0 : isPassword ? 0.28 : 0.4,
        delay: isPassword && !reduceMotion ? 0.12 : 0,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => {
          shutRef.current = value
          setVar('shut', value)
        },
      })
    }, delay)

    return () => {
      window.clearTimeout(timer)
      shutting?.stop()
    }
  }, [mode, moveTo, reduceMotion, setVar])

  useEffect(() => stopWings, [stopWings])

  const playPoses = useCallback(
    async (poses: Pose[]) => {
      if (reduceMotion || isBusyRef.current || modeRef.current === 'password') {
        return
      }

      isBusyRef.current = true
      for (const pose of poses) {
        await moveTo(pose)
      }
      isBusyRef.current = false
    },
    [moveTo, reduceMotion],
  )

  useEffect(() => {
    if (reduceMotion) {
      return
    }

    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          schedule()
          playPoses(FLUTTER)
        },
        11000 + Math.random() * 6000,
      )
    }

    schedule()
    return () => window.clearTimeout(timer)
  }, [reduceMotion, playPoses])

  useEffect(() => {
    let timer = 0
    let closing: ReturnType<typeof animate> | undefined
    let opening: ReturnType<typeof animate> | undefined

    const setBlink = (value: number) => {
      setVar('blink', value)
      setVar('blink-w', reduceMotion ? 0 : value)
    }

    const blink = (onDone: () => void) => {
      closing = animate(0, 1, {
        duration: 0.18,
        ease: 'easeIn',
        onUpdate: setBlink,
        onComplete: () => {
          opening = animate(1, 0, {
            duration: 0.42,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: setBlink,
            onComplete: onDone,
          })
        },
      })
    }

    const schedule = () => {
      timer = window.setTimeout(
        () => {
          blink(() => {
            if (Math.random() < 0.15) {
              timer = window.setTimeout(() => blink(schedule), 140)
            } else {
              schedule()
            }
          })
        },
        3200 + Math.random() * 3300,
      )
    }

    schedule()
    return () => {
      window.clearTimeout(timer)
      closing?.stop()
      opening?.stop()
    }
  }, [reduceMotion, setVar])

  useEffect(() => {
    const svg = svgRef.current

    if (!svg) {
      return
    }

    const look = (x: number, y: number) => {
      setVar('look-x', x)
      setVar('look-y', y)
    }

    if (mode === 'email') {
      look(-MAX_LOOK + 2 * MAX_LOOK * Math.min(progress / 28, 1), 3.5)
      return
    }

    const lookToward = (targetX: number, targetY: number, maxLook: number) => {
      const rect = svg.getBoundingClientRect()
      const dx = targetX - (rect.left + rect.width / 2)
      const dy = targetY - (rect.top + rect.height * 0.33)
      const distance = Math.hypot(dx, dy) || 1
      const strength = Math.min(distance / 120, 1) * maxLook
      look((dx / distance) * strength, (dy / distance) * strength)
    }

    let glanceTimer = 0
    let isGlancing = false

    const lookAtText = () => {
      const target = lookAt?.current

      if (!target || isGlancing) {
        return
      }

      const rect = target.getBoundingClientRect()
      lookToward(rect.left + rect.width / 2, rect.top + rect.height / 2, TEXT_LOOK)
    }

    const handlePointerMove = (event: PointerEvent) => {
      isGlancing = true
      lookToward(event.clientX, event.clientY, MAX_LOOK)
      window.clearTimeout(glanceTimer)
      glanceTimer = window.setTimeout(() => {
        isGlancing = false
        lookAtText()
      }, GLANCE_MS)
    }

    lookAtText()

    const observer = new ResizeObserver(lookAtText)
    observer.observe(svg)
    if (lookAt?.current) {
      observer.observe(lookAt.current)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('resize', lookAtText)
    window.addEventListener('scroll', lookAtText, { passive: true })

    return () => {
      window.clearTimeout(glanceTimer)
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', lookAtText)
      window.removeEventListener('scroll', lookAtText)
    }
  }, [mode, progress, lookAt, setVar])

  return (
    <svg
      ref={svgRef}
      className={mode === 'password' ? 'falcon falcon--hiding' : 'falcon'}
      viewBox="0 0 480 360"
      aria-hidden="true"
      onPointerEnter={() => playPoses(FLAP)}
      onPointerDown={() => playPoses(FLAP)}
    >
      <defs>
        <path id="falcon-long" d="M0 0C-12 -10 -15 -70 -3 -112Q2 -128 6 -108C15 -68 11 -12 0 0Z" />
        <path
          id="falcon-long-tip"
          d="M-9.6 -88C-8 -100 -6 -108 -3 -112Q2 -128 6 -108C7.6 -101 8.6 -94 9 -88Q0 -84 -9.6 -88Z"
        />
        <path
          id="falcon-blunt-tip"
          d="M-17.4 -80C-16 -90 -15 -93 -13 -96C-8 -118 8 -118 13 -96C15 -93 16 -90 17.4 -80Q0 -74 -17.4 -80Z"
        />
        <path
          id="falcon-long-rachis"
          d="M0 -4Q2 -50 2 -98"
          fill="none"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          id="falcon-blunt"
          d="M0 0C-17 -8 -20 -60 -13 -96C-8 -118 8 -118 13 -96C20 -60 17 -8 0 0Z"
        />
        <path
          id="falcon-blunt-rachis"
          d="M0 -4L0 -96"
          fill="none"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path id="falcon-short" d="M0 0C-16 -6 -18 -34 -8 -52Q0 -64 8 -52C18 -34 16 -6 0 0Z" />
        <path
          id="falcon-short-rachis"
          d="M0 -4L0 -46"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path id="falcon-stripe" d="M0 -34C-5 -38 -6 -70 -1 -88Q0 -92 1 -88C6 -70 5 -38 0 -34Z" />
        <path
          id="falcon-chevron"
          d="M-8 -4L0 4L8 -4"
          fill="none"
          stroke="#C9B79A"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path id="falcon-scallop" d="M-9 0Q0 11 9 0Q0 4 -9 0Z" />
        <clipPath id="falcon-head">
          <ellipse cx="240" cy="122" rx="80" ry="78" />
        </clipPath>
      </defs>

      <g className="falcon__all">
        <g className="falcon__body">
          <g className="falcon__lift">
            <ellipse cx="240" cy="262" rx="80" ry="80" fill="#4F6B8A" />
            <ellipse cx="240" cy="268" rx="56" ry="66" fill="#FFF4E0" />
            {CHEVRON_ROWS.map((row) =>
              row.xs.map((x) => (
                <use key={`${row.y}-${x}`} href="#falcon-chevron" x={x} y={row.y} />
              )),
            )}
            <ellipse cx="240" cy="204" rx="66" ry="20" fill="#3E5570" />

            <ellipse cx="240" cy="122" rx="80" ry="78" fill="#1E2228" />
            <g clipPath="url(#falcon-head)" fill="#2C3440">
              {HOOD_SCALLOPS.map((scallop) => (
                <use
                  key={`${scallop.x}-${scallop.y}`}
                  href="#falcon-scallop"
                  x={scallop.x}
                  y={scallop.y}
                />
              ))}
            </g>
            <path
              clipPath="url(#falcon-head)"
              d="M150 126C156 148 180 156 196 152C214 148 224 144 240 144C256 144 266 148 284 152C300 156 324 148 330 126L330 210L150 210Z"
              fill="#fff"
            />
            <path d="M184 78Q214 46 262 58Q222 56 192 92Z" fill="#3E5570" />
            <ellipse
              cx="214"
              cy="70"
              rx="28"
              ry="9"
              fill="#fff"
              opacity="0.08"
              transform="rotate(-24 214 70)"
            />

            <g clipPath="url(#falcon-head)" fill="#1E2228">
              <path d="M186 134C186 152 192 172 204 192C214 178 222 162 222 146L222 134Z" />
              <path d="M294 134C294 152 288 172 276 192C266 178 258 162 258 146L258 134Z" />
            </g>

            <Eye cx={202} />
            <Eye cx={278} />

            <path
              d="M227 130C227 124 253 124 253 130L251 146C246 150 234 150 229 146Z"
              fill="#FFC21A"
            />
            <path
              d="M229 146C234 150 246 150 251 146L250 142C245 145 235 145 230 142Z"
              fill="#E6A800"
            />
            <path
              d="M229 144H251C252 154 247 162 240 168C233 162 228 154 229 144Z"
              fill="#5E6B7D"
            />
            <path d="M238 146C237 152 238 158 240 162C242 158 243 152 242 146Z" fill="#8FA6BF" />
            <circle cx="233.5" cy="135" r="2.2" fill="#B98500" />
            <circle cx="246.5" cy="135" r="2.2" fill="#B98500" />
            <path
              d="M234 160C236 166 244 166 246 160C245 167 242 172 240 173C238 172 235 167 234 160Z"
              fill="#3E5570"
            />

            <g transform="translate(480 0) scale(-1 1)">
              <Wing phase={1.3} />
            </g>
            <Wing phase={0} />
          </g>
        </g>
        <Foot x={218} />
        <Foot x={262} />
      </g>
    </svg>
  )
}

export default Falcon
