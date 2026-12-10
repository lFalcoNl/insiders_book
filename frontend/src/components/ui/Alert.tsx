import { t } from '../../i18n'
import { motion } from 'motion/react'
import { fadeSlideIn } from '../../lib/motion'

export const Alert = ({ message }: { message: string }) => (
  <motion.div
    {...fadeSlideIn}
    role="alert"
    className="rounded-md bg-danger/10 px-4 py-3 text-subhead text-danger"
  >
    {t(message)}
  </motion.div>
)
