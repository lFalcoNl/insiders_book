import { t } from '../../i18n'
import { AnimatePresence, motion } from 'motion/react'
import { liquidSpring } from '../../lib/motion'
import { useToastStore, type ToastTone } from '../../store/toast'
import { AlertIcon, CheckIcon, CloseIcon } from './Icons'
import { IconButton } from './IconButton'

const TONES: Record<
  ToastTone,
  { icon: typeof CheckIcon; iconClass: string; role: 'status' | 'alert' }
> = {
  success: { icon: CheckIcon, iconClass: 'bg-success/15 text-success', role: 'status' },
  error: { icon: AlertIcon, iconClass: 'bg-danger/12 text-danger', role: 'alert' },
}

export const Toaster = () => {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div className="pointer-events-none fixed right-4 bottom-28 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 sm:bottom-6">
      <AnimatePresence initial={false}>
        {toasts.map(({ id, tone, message }) => {
          const { icon: Icon, iconClass, role } = TONES[tone]

          return (
            <motion.div
              key={id}
              layout
              role={role}
              initial={{ opacity: 0, x: 48, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 48, scale: 0.96 }}
              transition={liquidSpring}
              className="glass pointer-events-auto flex items-center gap-3 rounded-lg py-2 pr-2 pl-3 shadow-lg"
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${iconClass}`}
              >
                <Icon className="size-4" />
              </span>
              <p className="min-w-0 flex-1 text-subhead text-label">{t(message)}</p>
              <IconButton
                label={t('Dismiss')}
                size="sm"
                onClick={() => dismiss(id)}
                icon={<CloseIcon className="size-4" />}
              />
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
