import { Component, type ReactNode, type ErrorInfo } from 'react'

interface State { hasError: boolean; message: string }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(e: Error): State {
    return { hasError: true, message: e.message }
  }

  componentDidCatch(e: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', e, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="glass-card p-8 max-w-md text-center space-y-4">
            <p className="font-display font-bold text-xl text-text-primary">Something went wrong</p>
            <p className="text-sm font-mono text-danger bg-danger/10 rounded-lg p-3">{this.state.message}</p>
            <button
              className="btn-primary mx-auto"
              onClick={() => { this.setState({ hasError: false, message: '' }); window.location.href = '/' }}
            >
              Reload
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
