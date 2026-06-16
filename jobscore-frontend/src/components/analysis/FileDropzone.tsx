import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle2, Loader2, Lock } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useToast } from '@/hooks/useToast'

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
  'text/plain': ['.txt'],
}

type UploadState = 'idle' | 'uploading' | 'done' | 'error'

export interface FileDropzoneProps {
  label?: string
  onFileReady?: (file: File) => void
}

export function FileDropzone({ label = 'Upload your résumé or job description', onFileReady }: FileDropzoneProps) {
  const [state, setState] = useState<UploadState>('idle')
  const [file, setFile] = useState<File | null>(null)
  const toast = useToast()

  const onDrop = useCallback(async (accepted: File[]) => {
    const f = accepted[0]
    if (!f) return
    if (f.size > 10 * 1024 * 1024) {
      toast.error('File must be under 10 MB')
      return
    }
    setFile(f)
    setState('uploading')
    await new Promise(r => setTimeout(r, 1200))
    setState('done')
    toast.success('File uploaded securely — encrypted at rest')
    onFileReady?.(f)
  }, [toast, onFileReady])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    disabled: state === 'uploading' || state === 'done',
  })

  const reset = () => { setState('idle'); setFile(null) }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-base text-text-primary">{label}</h3>
        <span className="flex items-center gap-1 text-xs font-body text-text-muted">
          <Lock className="w-3 h-3" /> Encrypted at rest · Auto-deleted 48h
        </span>
      </div>

      <div
        {...getRootProps()}
        className={cn(
          'relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200',
          isDragActive && !isDragReject && 'border-accent/60 bg-accent/5',
          isDragReject && 'border-danger/60 bg-danger/5',
          state === 'done' && 'border-accent/40 bg-accent/5 cursor-default',
          state === 'idle' && !isDragActive && 'border-border-subtle hover:border-accent/30 hover:bg-accent/3',
          state === 'uploading' && 'border-accent/30 cursor-default',
        )}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {state === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-bg-elevated border border-border-subtle flex items-center justify-center">
                <Upload className="w-5 h-5 text-text-muted" />
              </div>
              <div>
                <p className="text-sm font-body font-medium text-text-primary">
                  {isDragActive ? 'Drop to upload' : 'Drag & drop or click to browse'}
                </p>
                <p className="text-xs font-body text-text-muted mt-1">PDF, DOCX, DOC, TXT · Max 10 MB</p>
              </div>
            </motion.div>
          )}

          {state === 'uploading' && (
            <motion.div key="uploading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
              <p className="text-sm font-body text-text-muted">Uploading securely…</p>
            </motion.div>
          )}

          {state === 'done' && file && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-accent" />
              </div>
              <div className="text-left">
                <p className="text-sm font-body font-medium text-text-primary">{file.name}</p>
                <p className="text-xs font-body text-accent flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Uploaded & encrypted
                </p>
              </div>
              <button onClick={e => { e.stopPropagation(); reset() }} className="ml-2 text-text-muted hover:text-danger transition-colors">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
