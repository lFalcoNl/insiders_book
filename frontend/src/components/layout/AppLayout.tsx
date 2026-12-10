import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

export const AppLayout = () => (
  <div className="min-h-screen font-sans">
    <div className="sticky top-0 z-20 px-4 pt-4">
      <Navbar />
    </div>
    <main className="mx-auto max-w-5xl px-4 pt-10 pb-20">
      <Outlet />
    </main>
  </div>
)
