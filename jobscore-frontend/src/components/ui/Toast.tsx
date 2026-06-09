import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useToastProvider } from '@/hooks/useToast'
import type { Toast as ToastType } from '@/hooks/useToast'

const icons = {
  success: <CheckCircle2 className="w-4 h-4 text-accent" />,
  error: <XCircle className="w-4 h-4 text-danger" />,
  warn: <AlertTriangle className="w-4 h-4 text-warn" />,
  info: <Info className="w-4 h-4 text-info" />,
}

function ToastItem({ toast, onRemove }: { toast: ToastType; onRemove: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 48, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 48, scale: 0.95 }}
      className="flex items-start gap-3 bg-bg-elevated border border-border-subtle rounded-xl px-4 py-3 shadow-card max-w-sm"
    >
      {icons[toast.type]}
      <p className="text-sm text-text-primary font-body flex-1">{toast.message}</p>
      <button onClick={onRemove} className="text-text-muted hover:text-text-primary transition-colors">
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  )
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { toasts, remove } = useToastProvider()
  return (
    <>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map(t => (
            <ToastItem key={t.id} toast={t} onRemove={() => remove(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
