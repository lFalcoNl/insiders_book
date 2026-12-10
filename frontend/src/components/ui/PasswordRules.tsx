import { t } from '../../i18n'
import { AnimatePresence, motion } from 'motion/react'
import { PASSWORD_RULES } from '../../lib/validation'

type PasswordRulesProps = {
  value: string
  visible: boolean
}

const LEVEL_COLORS = {
  weak: 'bg-danger',
  fair: 'bg-warning',
  strong: 'bg-success',
}

const RuleMark = ({ done }: { done: boolean }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 shrink-0 overflow-visible">
    <motion.circle
      cx="10"
      cy="10"
      r="8.5"
      initial={false}
      animate={{ scale: done ? [1, 1.18, 1] : 1 }}
      transition={{ duration: 0.35 }}
      className={`origin-center fill-none stroke-[1.5] transition-colors ${
        done ? 'fill-success stroke-success' : 'stroke-muted opacity-60'
      }`}
    />
    <motion.path
      d="M6 10.3 8.8 13 14 7.4"
      initial={false}
      animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="fill-none stroke-white stroke-2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const PasswordRules = ({ value, visible }: PasswordRulesProps) => {
  const passed = PASSWORD_RULES.filter((rule) => rule.test(value)).length
  const level = passed === PASSWORD_RULES.length ? 'strong' : passed >= 3 ? 'fair' : 'weak'

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 34 }}
          className="overflow-hidden px-4"
        >
          <div aria-hidden="true" className="flex gap-1 pt-3">
            {PASSWORD_RULES.map((rule, index) => (
              <span
                key={rule.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  index < passed ? LEVEL_COLORS[level] : 'bg-separator'
                }`}
              />
            ))}
          </div>
          <ul aria-label={t('Password requirements')} className="flex flex-col gap-1 pt-2.5 pb-0.5">
            {PASSWORD_RULES.map((rule) => {
              const done = rule.test(value)
              return (
                <li
                  key={rule.id}
                  aria-label={`${t(rule.label)}: ${done ? t('done') : t('not yet')}`}
                  className={`flex items-center gap-2 text-footnote leading-[18px] transition-colors ${
                    done ? 'text-label' : 'text-muted'
                  }`}
                >
                  <RuleMark done={done} />
                  {t(rule.label)}
                </li>
              )
            })}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
