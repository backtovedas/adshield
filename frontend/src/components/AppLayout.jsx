import { AnimatePresence, motion } from 'framer-motion'
import { History, LayoutDashboard, Library, Menu, Plus, ScanSearch, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

import { useApi } from '../hooks/useApi.js'
import { api } from '../services/api.js'
import Logo from './Logo.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const NAV = [
  { to: '/app/audit', label: 'Audit an ad', icon: ScanSearch },
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/history', label: 'Audit history', icon: History },
  { to: '/app/samples', label: 'Sample ads', icon: Library },
]

function titleFor(pathname) {
  if (pathname.startsWith('/app/audits/')) return 'Audit report'
  return NAV.find((item) => pathname.startsWith(item.to))?.label ?? (pathname === '/app' ? NAV[0].label : 'AdShield AI')
}

function NavList({ onNavigate }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[0.93rem] font-medium transition-colors ${
              isActive || (pathname === '/app' && to === '/app/audit')
                ? 'bg-accent-soft text-accent'
                : 'text-soft hover:bg-sunken hover:text-text'
            }`
          }
        >
          <Icon className="size-[1.1rem]" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function AiStatus() {
  const { data, error } = useApi(api.health)
  if (!data && !error) return null
  const on = data?.ai.available
  return (
    <span
      className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-soft sm:inline-flex"
      title={error ?? (on ? `Model: ${data.ai.model}` : 'Add GEMINI_API_KEY in backend/.env to switch AI on')}
    >
      <span className={`size-2 rounded-full ${error ? 'bg-high' : on ? 'bg-clear' : 'bg-blue'}`} aria-hidden />
      {error ? 'Server offline' : on ? 'Rules + Gemini AI' : 'Rule engine only'}
    </span>
  )
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-8 border-r border-line bg-surface p-5 lg:flex">
        <Logo />
        <NavList />
        <p className="mt-auto text-xs leading-relaxed text-muted">
          AdShield flags wording to check. It cannot verify claims outside the ad and is not legal advice.
        </p>
      </aside>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="flex h-full w-72 max-w-[85vw] flex-col gap-8 border-r border-line bg-surface p-5"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'tween', duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="p-1">
                  <X className="size-5" />
                </button>
              </div>
              <NavList onNavigate={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-surface px-4 py-3 sm:px-8">
        <button type="button" className="p-1 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="size-6" />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-xl font-bold">{titleFor(pathname)}</h1>
        <AiStatus />
        <ThemeToggle />
        <Link to="/app/audit" state={{ fresh: Date.now() }} className="btn btn-ghost !py-2">
          <Plus className="size-4" aria-hidden />
          New audit
        </Link>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
