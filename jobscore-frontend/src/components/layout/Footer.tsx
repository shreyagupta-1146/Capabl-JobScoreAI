import { Link } from 'react-router-dom'
import { Zap, Github, Twitter } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border-subtle mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-bg-base" strokeWidth={2.5} />
            </div>
            <span className="font-display font-semibold text-sm text-text-primary">
              JobScore<span className="text-accent">AI</span>
            </span>
          </div>

          <nav className="flex flex-wrap gap-6 text-sm font-body text-text-muted">
            <Link to="/" className="hover:text-text-primary transition-colors">Home</Link>
            <Link to="/dashboard" className="hover:text-text-primary transition-colors">Dashboard</Link>
            <a href="#" className="hover:text-text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-text-primary transition-colors">Terms</a>
          </nav>

          <div className="flex items-center gap-4">
            <a href="#" className="text-text-muted hover:text-text-primary transition-colors">
              <Github className="w-4 h-4" />
            </a>
            <a href="#" className="text-text-muted hover:text-text-primary transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border-subtle">
          <p className="text-xs font-body text-text-muted text-center">
            © 2026 JobScoreAI · Built by Coderhats · Data from compliant public sources
          </p>
        </div>
      </div>
    </footer>
  )
}
