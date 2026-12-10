import { motion } from 'motion/react'
import { t, useLocaleStore } from '../../i18n'
import { glassPress } from '../../lib/motion'

export const LanguageToggle = () => {
  const locale = useLocaleStore((state) => state.locale)
  const setLocale = useLocaleStore((state) => state.setLocale)
  const next = locale === 'uk' ? 'en' : 'uk'

  return (
    <motion.button
      type="button"
      onClick={() => setLocale(next)}
      aria-label={next === 'uk' ? t('Switch to Ukrainian') : t('Switch to English')}
      title={next === 'uk' ? t('Switch to Ukrainian') : t('Switch to English')}
      className="glass flex size-control-md shrink-0 items-center justify-center rounded-full text-footnote font-semibold tracking-wide text-label"
      {...glassPress}
    >
      {locale === 'uk' ? 'UA' : 'EN'}
    </motion.button>
  )
}
