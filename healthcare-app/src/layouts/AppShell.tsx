import { CalendarPlus, FileText, LayoutDashboard, LogOut, Menu, User } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'
import { useAuth } from '../state/auth'
import { Button } from '../components/ui/Button'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/book', label: 'Book Appointment', icon: CalendarPlus },
  { to: '/records', label: 'Medical Records', icon: FileText },
  { to: '/profile', label: 'Profile', icon: User },
]

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-2xl bg-sky-600 text-white shadow-sm">
        <span className="text-lg font-semibold" aria-hidden="true">
          H
        </span>
      </div>
      <div className="leading-tight">
        <div className="text-sm font-semibold text-slate-900">HealthCare</div>
        <div className="text-xs text-slate-500">Patient Portal</div>
      </div>
    </div>
  )
}

function Sidebar({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Brand />
      <nav aria-label="Primary" className="flex flex-1 flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                'hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-sky-500',
                isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700',
              )
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <Button variant="secondary" className="justify-start" onClick={onLogout}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Logout
      </Button>
    </div>
  )
}

export function AppShell() {
  const { patient, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-full bg-slate-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>

      <div className="mx-auto grid min-h-full max-w-7xl grid-cols-1 md:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-white md:block">
          <Sidebar onLogout={handleLogout} />
        </aside>

        <div className="flex min-h-full flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
            <div className="flex items-center justify-between px-4 py-3 md:px-8">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </Button>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Welcome back</div>
                  <div className="text-xs text-slate-600">{patient?.name ?? 'Patient'}</div>
                </div>
              </div>

              <div className="hidden items-center gap-2 md:flex">
                <Button variant="secondary" size="sm" onClick={handleLogout} aria-label="Logout">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </Button>
              </div>
            </div>
          </header>

          <main id="main" className="flex-1 px-4 py-6 md:px-8 md:py-8">
            <Outlet />
          </main>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          />
          <div className="absolute left-0 top-0 h-full w-[85%] max-w-sm bg-white shadow-xl">
            <Sidebar
              onLogout={() => {
                setMobileOpen(false)
                handleLogout()
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

