import { Link } from 'react-router-dom'
import { Home, Zap } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
        <Zap className="w-8 h-8 text-accent" />
      </div>
      <div>
        <h1 className="font-display font-bold text-5xl text-text-primary">404</h1>
        <p className="font-body text-text-muted mt-2">This page doesn't exist — but those ghost jobs sure do.</p>
      </div>
      <Link to="/" className="btn-primary inline-flex">
        <Home className="w-4 h-4" />
        Back to Home
      </Link>
    </div>
  )
}
