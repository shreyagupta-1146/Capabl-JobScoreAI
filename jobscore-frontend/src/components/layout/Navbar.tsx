import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Menu, X, BarChart3, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

const NAV_LINKS = [
  { label: 'Analyze', href: '/analyze/demo', icon: Search },
  { label: 'Dashboard', href: '/dashboard', icon: BarChart3 },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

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
            <button className="text-sm font-body font-medium text-text-muted hover:text-text-primary transition-colors">
              Sign in
            </button>
            <Link to="/">
              <Button size="sm">Score a Job</Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
            onClick={() => setOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
              onClick={() => setOpen(false)}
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
                <button onClick={() => setOpen(false)} className="p-2 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    to={href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-3">
                <button className="text-sm font-body font-medium text-text-muted hover:text-text-primary">Sign in</button>
                <Link to="/" onClick={() => setOpen(false)}>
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
