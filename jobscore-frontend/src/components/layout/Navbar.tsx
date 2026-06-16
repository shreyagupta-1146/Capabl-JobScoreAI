import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Menu, X, BarChart3, Search, LogOut, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { useAuth } from '@/hooks/useAuth'

const NAV_LINKS = [
  { label: 'Analyze', href: '/analyze/demo', icon: Search },
  { label: 'Dashboard', href: '/dashboard', icon: BarChart3 },
]

function SignInModal({ onClose }: { onClose: () => void }) {
  const { signIn } = useAuth()
  const [error, setError] = useState('')
  const emailRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    emailRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.currentTarget)
    const emailVal = (fd.get('email') as string ?? '').trim()
    const passVal = fd.get('password') as string ?? ''
    const ok = signIn(emailVal, passVal)
    if (ok) {
      onClose()
    } else {
      setError(passVal.length < 6 ? 'Password must be at least 6 characters.' : 'Enter a valid email address.')
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ type: 'spring', damping: 26, stiffness: 380 }}
          className="pointer-events-auto w-full max-w-sm glass-card p-8 space-y-6"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center shadow-glow-sm">
                  <Zap className="w-3.5 h-3.5 text-bg-base" strokeWidth={2.5} />
                </div>
                <span className="font-display font-semibold text-text-primary">
                  JobScore<span className="text-accent">AI</span>
                </span>
              </div>
              <h2 className="font-display font-bold text-xl text-text-primary">Sign in</h2>
              <p className="text-sm font-body text-text-muted mt-0.5">Access your analysis history</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-body font-medium text-text-muted uppercase tracking-wide">Email</label>
              <input
                ref={emailRef}
                type="email"
                name="email"
                placeholder="you@example.com"
                required
                className={cn(
                  'w-full px-4 py-2.5 rounded-xl bg-bg-elevated border text-sm font-body text-text-primary placeholder:text-text-subtle',
                  'focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all',
                  error ? 'border-danger/60' : 'border-border-subtle'
                )}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-body font-medium text-text-muted uppercase tracking-wide">Password</label>
              <input
                type="password"
                name="password"
                placeholder="Min. 6 characters"
                required
                className={cn(
                  'w-full px-4 py-2.5 rounded-xl bg-bg-elevated border text-sm font-body text-text-primary placeholder:text-text-subtle',
                  'focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all',
                  error ? 'border-danger/60' : 'border-border-subtle'
                )}
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-body text-danger"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <Button type="submit" className="w-full justify-center">
              Sign in
            </Button>
          </form>

          <p className="text-center text-xs font-body text-text-subtle">
            This is a demo — any email + password (6+ chars) works.
          </p>
        </motion.div>
      </div>
    </>
  )
}

function UserMenu({ name, onSignOut }: { name: string; onSignOut: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bg-elevated border border-border-subtle hover:border-accent/40 transition-all group"
      >
        <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
          <span className="text-xs font-body font-semibold text-accent">{initials}</span>
        </div>
        <span className="text-sm font-body font-medium text-text-primary max-w-[100px] truncate">{name}</span>
        <ChevronDown className={cn('w-3.5 h-3.5 text-text-muted transition-transform', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 mt-2 w-44 glass-card py-1 shadow-lg"
          >
            <div className="px-4 py-2 border-b border-border-subtle">
              <p className="text-xs font-body text-text-muted truncate">{name}</p>
            </div>
            <button
              onClick={() => { onSignOut(); setOpen(false) }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-text-muted hover:text-danger hover:bg-danger/5 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, signOut } = useAuth()

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 h-16">
        <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-xl border-b border-border-subtle" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-accent transition-all duration-200">
              <Zap className="w-4 h-4 text-bg-base" strokeWidth={2.5} />
            </div>
            <span className="font-display font-semibold text-base text-text-primary tracking-tight">
              JobScore<span className="text-accent">AI</span>
            </span>
          </Link>

          {/* Center links — desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                to={href}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-body font-medium transition-all duration-150',
                  pathname.startsWith(href.split('/')[1] === '' ? '/' : `/${href.split('/')[1]}`) && href !== '/analyze/demo'
                    ? 'text-accent bg-accent/10'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-elevated',
                )}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <UserMenu name={user.name} onSignOut={signOut} />
            ) : (
              <button
                onClick={() => setSignInOpen(true)}
                className="text-sm font-body font-medium text-text-muted hover:text-text-primary transition-colors"
              >
                Sign in
              </button>
            )}
            <Link to="/">
              <Button size="sm">Score a Job</Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Sign in modal */}
      <AnimatePresence>
        {signInOpen && <SignInModal onClose={() => setSignInOpen(false)} />}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-72 bg-bg-surface border-l border-border-subtle p-6 flex flex-col gap-6 md:hidden"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-semibold text-text-primary">
                  JobScore<span className="text-accent">AI</span>
                </span>
                <button onClick={() => setDrawerOpen(false)} className="p-2 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    to={href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-3">
                {user ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 px-2 py-1.5">
                      <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center">
                        <span className="text-xs font-semibold text-accent">
                          {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm font-body text-text-primary truncate">{user.name}</span>
                    </div>
                    <button
                      onClick={() => { signOut(); setDrawerOpen(false) }}
                      className="flex items-center gap-2 text-sm font-body font-medium text-text-muted hover:text-danger transition-colors px-2"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setDrawerOpen(false); setSignInOpen(true) }}
                    className="text-sm font-body font-medium text-text-muted hover:text-text-primary"
                  >
                    Sign in
                  </button>
                )}
                <Link to="/" onClick={() => setDrawerOpen(false)}>
                  <Button className="w-full justify-center">Score a Job</Button>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
