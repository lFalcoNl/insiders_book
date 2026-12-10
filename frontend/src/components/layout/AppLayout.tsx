import { motion } from 'motion/react'
import { Outlet, useLocation } from 'react-router-dom'
import { pageEnter } from '../../lib/motion'
import { Navbar } from './Navbar'
import { TabBar } from './TabBar'

export const AppLayout = () => {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen font-sans">
      <div className="sticky top-0 z-20 px-4 pt-4">
        <Navbar />
      </div>
      <motion.main
        key={pathname}
        {...pageEnter}
        className="mx-auto max-w-5xl px-4 pt-8 pb-32 sm:pt-10 sm:pb-20"
      >
        <Outlet />
      </motion.main>
      <TabBar />
    </div>
  )
}
