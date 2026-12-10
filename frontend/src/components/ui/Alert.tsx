import { motion } from 'motion/react'
import { fadeSlideIn } from '../../lib/motion'

export const Alert = ({ message }: { message: string }) => (
  <motion.div
    {...fadeSlideIn}
    role="alert"
    className="rounded-group bg-danger/10 px-4 py-3 text-[15px] text-danger"
  >
    {message}
  </motion.div>
)
