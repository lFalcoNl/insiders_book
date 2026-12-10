import { t } from '../../i18n'
import { AnimatePresence, motion } from 'motion/react'
import { AlertIcon } from './Icons'

type FieldMessageProps = {
  id?: string
  message?: string | null
  tone?: 'error' | 'hint'
}

export const FieldMessage = ({ id, message, tone = 'error' }: FieldMessageProps) => (
  <div aria-live="polite">
    <AnimatePresence initial={false} mode="wait">
      {message && (
        <motion.p
          key={message}
          id={id}
          role={tone === 'error' ? 'alert' : undefined}
          initial={{ opacity: 0, height: 0, y: -6 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className={`flex items-center gap-1.5 overflow-hidden px-4 pt-1.5 text-footnote leading-[18px] ${
            tone === 'error' ? 'text-danger' : 'text-muted'
          }`}
        >
          {tone === 'error' && <AlertIcon className="size-3.5 shrink-0" />}
          {t(message)}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
)
