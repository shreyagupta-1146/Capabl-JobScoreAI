import { useState } from 'react'
import { Bookmark, GitCompare, Share2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/hooks/useToast'

export function AnalysisActions({ jobId }: { jobId: string }) {
  const [saved, setSaved] = useState(false)
  const toast = useToast()

  const handleSave = () => {
    setSaved(true)
    toast.success('Analysis saved to your dashboard')
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.info('Link copied to clipboard')
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant={saved ? 'ghost' : 'outline'}
        onClick={handleSave}
        className={saved ? 'text-accent border-accent/30' : ''}
      >
        {saved ? <CheckCircle2 className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        {saved ? 'Saved' : 'Save to Dashboard'}
      </Button>
      <Button variant="primary">
        <GitCompare className="w-4 h-4" />
        Compare Similar Roles
      </Button>
      <Button variant="ghost" size="sm" onClick={handleShare}>
        <Share2 className="w-4 h-4" />
        Share
      </Button>
    </div>
  )
}
