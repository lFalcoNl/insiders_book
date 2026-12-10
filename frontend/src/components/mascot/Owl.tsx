import { useCallback, useEffect, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { animate, useReducedMotion } from 'motion/react'

type OwlProps = {
  mode: 'idle' | 'email' | 'password' | 'caught'
  progress: number
  peekTick?: number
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
const CAUGHT: Pose = { arm: 64, hand: 46, fan: 0.8 }
const PEEK_MS = 1300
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

const isCovered = (mode: OwlProps['mode']) => mode === 'password' || mode === 'caught'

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
        <g key={`${feather.angle}-${feather.x}`} className="owl__feather" style={style}>
          <g className="owl__fan">
            <g
              transform={`translate(${feather.x} ${feather.y}) rotate(${feather.angle}) scale(${feather.sx} ${feather.sy})`}
            >
              <use
                href={`#owl-${kind}`}
                fill={isShadow ? shadow : fill}
                stroke={isShadow ? 'none' : '#34495F'}
                strokeWidth={isShadow ? 0 : 1.4}
                strokeLinejoin="round"
              />
              {!isShadow && tip && <use href={`#owl-${kind}-tip`} fill={tip} />}
              {!isShadow && <use href={`#owl-${kind}-rachis`} stroke={rachis} />}
              {!isShadow && stripe && <use href="#owl-stripe" fill={stripe} />}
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

function Wing({ phase, peeks = false }: { phase: number; peeks?: boolean }) {
  return (
    <g className={peeks ? 'owl__arm owl__arm--peek' : 'owl__arm'}>
      <g className="owl__idle" style={{ '--sway-delay': `${-phase}s` } as CSSProperties}>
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

        <g className="owl__hand">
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
            <use key={`${x}-${y}`} href="#owl-scallop" x={x} y={y} />
          ))}
        </g>
      </g>
    </g>
  )
}

const TOE_ANGLES = [-32, 0, 32]

function Foot({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 328)`}>
      <rect x="-5.5" y="-8" width="11" height="14" rx="5.5" fill="#E6A800" />
      {TOE_ANGLES.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M-4.6 0C-4.6 -3 4.6 -3 4.6 0V10C4.6 14 -4.6 14 -4.6 10Z" fill="#FFC21A" />
          <path d="M-3.4 11.5C-3 17 1 20.5 5 18.6C2 18 1.6 15.4 2.4 11.5Z" fill="#1E2228" />
        </g>
      ))}
    </g>
  )
}

function BookStack() {
  return (
    <g>
      <rect x="150" y="356" width="180" height="24" rx="5" fill="#1E2228" />
      <rect x="162" y="356" width="5" height="24" fill="#FFC21A" />
      <rect x="313" y="356" width="5" height="24" fill="#FFC21A" />
      <rect x="196" y="363" width="88" height="10" rx="3" fill="#FFF4E0" />
      <rect x="166" y="334" width="148" height="22" rx="5" fill="#4F6B8A" />
      <rect x="178" y="334" width="5" height="22" fill="#FFC21A" />
      <rect x="297" y="334" width="5" height="22" fill="#FFC21A" />
      <rect x="206" y="342" width="68" height="6" rx="3" fill="#8FA6BF" />
    </g>
  )
}

function Eye({ cx }: { cx: number }) {
  const clipId = `owl-eye-${cx}`

  return (
    <g>
      <clipPath id={clipId}>
        <circle cx={cx} cy="120" r="23" />
      </clipPath>
      <g className="owl__eye">
        <circle cx={cx} cy="120" r="26" fill="#1E2228" />
        <circle cx={cx} cy="120" r="23" fill="#FFC21A" />
        <g clipPath={`url(#${clipId})`}>
          <g className="owl__iris">
            <circle cx={cx} cy="120" r="14" fill="#120D09" />
            <circle cx={cx - 5} cy="114" r="5.4" fill="#fff" />
            <circle cx={cx + 5} cy="125.5" r="2.6" fill="#fff" />
          </g>
        </g>
        <path d={`M${cx - 30} 130Q${cx} 142 ${cx + 30} 130V152H${cx - 30}Z`} fill="#FFF4E0" />
      </g>
      <path
        className="owl__lid"
        d={`M${cx - 18} 118Q${cx} 134 ${cx + 18} 118`}
        fill="none"
        stroke="#3E5570"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </g>
  )
}

function Owl({ mode, progress, peekTick = 0, lookAt }: OwlProps) {
  const reduceMotion = useReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  const poseRef = useRef<Pose>({ ...FOLDED })
  const controlsRef = useRef<Array<ReturnType<typeof animate>>>([])
  const modeRef = useRef(mode)
  const isFirstRef = useRef(true)
  const isBusyRef = useRef(false)
  const shutRef = useRef(0)
  const peekRef = useRef(0)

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

  const tween = useCallback(
    (ref: RefObject<number>, name: string, target: number, duration: number, delay = 0) =>
      animate(ref.current, target, {
        duration: reduceMotion ? 0 : duration,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => {
          ref.current = value
          setVar(name, value)
        },
      }),
    [reduceMotion, setVar],
  )

  useEffect(() => {
    modeRef.current = mode
    isBusyRef.current = false

    const covered = isCovered(mode)
    const delay = isFirstRef.current ? 250 : 0

    let shutting: ReturnType<typeof animate> | undefined
    let peeking: ReturnType<typeof animate> | undefined
    let startled: ReturnType<typeof animate> | undefined

    const timer = window.setTimeout(() => {
      isFirstRef.current = false
      moveTo(mode === 'caught' ? CAUGHT : mode === 'password' ? HIDE : REST)
      peeking = tween(peekRef, 'peek', 0, 0.25)
      shutting = tween(shutRef, 'shut', covered ? 1 : 0, covered ? 0.28 : 0.4, covered ? 0.12 : 0)
      setVar('caught', mode === 'caught' ? 1 : 0)

      if (mode === 'caught' && !reduceMotion && svgRef.current) {
        startled = animate(
          svgRef.current,
          { x: [0, -7, 6, -5, 4, -2, 0], y: [0, -6, 0, -3, 0, 0, 0] },
          { duration: 0.55, ease: 'easeOut' },
        )
      }
    }, delay)

    return () => {
      window.clearTimeout(timer)
      shutting?.stop()
      peeking?.stop()
      startled?.stop()
    }
  }, [mode, moveTo, reduceMotion, setVar, tween])

  useEffect(() => {
    if (peekTick === 0 || modeRef.current !== 'password' || reduceMotion) {
      return
    }

    const lift = tween(peekRef, 'peek', 1, 0.22)
    const open = tween(shutRef, 'shut', 0.05, 0.22)
    setVar('look-x', 4)
    setVar('look-y', 8)

    const timer = window.setTimeout(() => {
      if (modeRef.current !== 'password') return
      tween(peekRef, 'peek', 0, 0.35)
      tween(shutRef, 'shut', 1, 0.3)
      setVar('look-x', 0)
      setVar('look-y', 3)
    }, PEEK_MS)

    return () => {
      window.clearTimeout(timer)
      lift.stop()
      open.stop()
    }
  }, [peekTick, reduceMotion, setVar, tween])

  useEffect(() => stopWings, [stopWings])

  const playPoses = useCallback(
    async (poses: Pose[]) => {
      if (reduceMotion || isBusyRef.current || isCovered(modeRef.current)) {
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

    if (isCovered(mode)) {
      return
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
      className={isCovered(mode) ? 'owl owl--hiding' : 'owl'}
      viewBox="0 0 480 384"
      aria-hidden="true"
      onPointerEnter={() => playPoses(FLAP)}
      onPointerDown={() => playPoses(FLAP)}
    >
      <defs>
        <path id="owl-long" d="M0 0C-12 -10 -15 -70 -3 -112Q2 -128 6 -108C15 -68 11 -12 0 0Z" />
        <path
          id="owl-long-tip"
          d="M-9.6 -88C-8 -100 -6 -108 -3 -112Q2 -128 6 -108C7.6 -101 8.6 -94 9 -88Q0 -84 -9.6 -88Z"
        />
        <path
          id="owl-blunt-tip"
          d="M-17.4 -80C-16 -90 -15 -93 -13 -96C-8 -118 8 -118 13 -96C15 -93 16 -90 17.4 -80Q0 -74 -17.4 -80Z"
        />
        <path
          id="owl-long-rachis"
          d="M0 -4Q2 -50 2 -98"
          fill="none"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          id="owl-blunt"
          d="M0 0C-17 -8 -20 -60 -13 -96C-8 -118 8 -118 13 -96C20 -60 17 -8 0 0Z"
        />
        <path
          id="owl-blunt-rachis"
          d="M0 -4L0 -96"
          fill="none"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path id="owl-short" d="M0 0C-16 -6 -18 -34 -8 -52Q0 -64 8 -52C18 -34 16 -6 0 0Z" />
        <path
          id="owl-short-rachis"
          d="M0 -4L0 -46"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path id="owl-stripe" d="M0 -34C-5 -38 -6 -70 -1 -88Q0 -92 1 -88C6 -70 5 -38 0 -34Z" />
        <path
          id="owl-chevron"
          d="M-8 -4L0 4L8 -4"
          fill="none"
          stroke="#C9B79A"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path id="owl-scallop" d="M-9 0Q0 11 9 0Q0 4 -9 0Z" />
        <clipPath id="owl-head">
          <path d="M240 62C266 62 288 66 304 74L324 42C328 37 335 39 333 45L329 98C333 109 335 119 335 128C335 170 300 202 240 204C180 202 145 170 145 128C145 119 147 109 151 98L147 45C145 39 152 37 156 42L176 74C192 66 214 62 240 62Z" />
        </clipPath>
      </defs>

      <BookStack />
      <g className="owl__all">
        <g className="owl__body">
          <g className="owl__lift">
            <ellipse cx="240" cy="262" rx="80" ry="80" fill="#4F6B8A" />
            <ellipse cx="240" cy="268" rx="56" ry="66" fill="#FFF4E0" />
            {CHEVRON_ROWS.map((row) =>
              row.xs.map((x) => <use key={`${row.y}-${x}`} href="#owl-chevron" x={x} y={row.y} />),
            )}
            <ellipse cx="240" cy="204" rx="44" ry="26" fill="#FFF4E0" />

            <path
              d="M240 62C266 62 288 66 304 74L324 42C328 37 335 39 333 45L329 98C333 109 335 119 335 128C335 170 300 202 240 204C180 202 145 170 145 128C145 119 147 109 151 98L147 45C145 39 152 37 156 42L176 74C192 66 214 62 240 62Z"
              fill="#4F6B8A"
            />
            <g clipPath="url(#owl-head)" fill="#45607D">
              {HOOD_SCALLOPS.map((scallop) => (
                <use
                  key={`${scallop.x}-${scallop.y}`}
                  href="#owl-scallop"
                  x={scallop.x}
                  y={scallop.y}
                />
              ))}
            </g>
            <path d="M151 45 156 42 176 74 160 90Z" fill="#3E5570" />
            <path d="M329 45 324 42 304 74 320 90Z" fill="#3E5570" />

            <circle cx="202" cy="122" r="43" fill="#3E5570" />
            <circle cx="278" cy="122" r="43" fill="#3E5570" />
            <circle cx="202" cy="122" r="40" fill="#FFF4E0" />
            <circle cx="278" cy="122" r="40" fill="#FFF4E0" />
            <path d="M240 92C234 104 232 116 234 128H246C248 116 246 104 240 92Z" fill="#3E5570" />

            <Eye cx={202} />
            <Eye cx={278} />

            <g className="owl__blush" fill="#F4A3A0">
              <ellipse cx="188" cy="153" rx="10" ry="6" />
              <ellipse cx="292" cy="153" rx="10" ry="6" />
            </g>

            <path
              d="M231 128C231 122 249 122 249 128C249 142 244 153 240 158C236 153 231 142 231 128Z"
              fill="#FFC21A"
            />
            <path
              d="M240 158C244 153 249 142 249 128C249 124 246 123 244 123C245 136 243 148 240 158Z"
              fill="#E6A800"
            />

            <g transform="translate(480 0) scale(-1 1)">
              <Wing phase={1.3} />
            </g>
            <Wing phase={0} peeks />
          </g>
        </g>
        <Foot x={218} />
        <Foot x={262} />
      </g>
    </svg>
  )
}

export default Owl
