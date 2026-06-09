import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { getBandLabel, getBandColor } from '@/lib/scoreBand'
import type { SimilarRole } from '@/types/domain'

export function SimilarRoles({ roles }: { roles: SimilarRole[] }) {
  if (!roles.length) return null

  return (
    <div>
      <h2 className="font-display font-semibold text-lg text-text-primary mb-4">
        Similar Roles — <span className="text-text-muted font-body font-normal text-sm">Better Signals</span>
      </h2>
      <div className="space-y-3">
        {roles.map(role => (
          <div
            key={role.id}
            className="glass-card p-4 flex items-center gap-4 hover:-translate-y-0.5 transition-transform duration-200"
          >
            {/* Score badge */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-lg font-display font-bold border"
              style={{ color: getBandColor(role.band), borderColor: getBandColor(role.band) + '40', backgroundColor: getBandColor(role.band) + '12' }}
            >
              {role.score}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-body font-medium text-sm text-text-primary truncate">{role.title}</p>
              <p className="text-xs font-body text-text-muted mt-0.5">
                {role.company} · <Badge variant="source" source={role.source}>{role.source}</Badge>
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="band" band={role.band}>{getBandLabel(role.band)}</Badge>
              <a
                href={role.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
