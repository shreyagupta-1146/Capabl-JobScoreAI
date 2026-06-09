import { Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { exportToCsv } from '@/lib/csv'
import { useToast } from '@/hooks/useToast'
import type { Analysis } from '@/types/domain'

export function ExportCsvButton({ analyses }: { analyses: Analysis[] }) {
  const toast = useToast()

  const handleExport = () => {
    exportToCsv(analyses)
    toast.success(`Exported ${analyses.length} analyses to CSV`)
  }

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="w-4 h-4" />
      Export CSV
    </Button>
  )
}
