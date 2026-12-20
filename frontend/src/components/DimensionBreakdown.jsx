import { ChevronDown } from 'lucide-react'

import { formatPoints } from '../utils/format.js'
import { RISK, riskFromScore, SEVERITY } from '../utils/risk.js'
import { Card } from './ui.jsx'

export default function DimensionBreakdown({ score }) {
  const formula = score.dimensions.map((d) => `− ${formatPoints(d.deduction)} (${d.key})`).join(' ')
  return (
    <Card>
      <h2 className="text-xl font-bold">How the score was calculated</h2>
      <p className="sunken mt-2 px-3 py-2 text-sm text-soft">
        100 {formula}
        {score.ceiling && ` − ${formatPoints(score.ceiling.deduction)} (critical-claim limit)`} = <strong className="text-text">{score.trust_score}</strong>
      </p>
      {score.ceiling && <p className="mt-2 text-sm font-medium text-high">{score.ceiling.reason}</p>}

      <ul className="mt-4 divide-y divide-line">
        {score.dimensions.map((dimension) => (
          <li key={dimension.key} className="py-4 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-semibold">{dimension.label}</h3>
              <p className="text-sm text-muted">
                weight {Math.round(dimension.weight * 100)}%, costs {formatPoints(dimension.deduction)} points
              </p>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: 'var(--color-track)' }}>
                <div className="h-full rounded-full" style={{ width: `${dimension.score}%`, minWidth: '0.5rem', background: RISK[riskFromScore(dimension.score)].color }} />
              </div>
              <span className="w-16 text-right text-sm font-semibold tabular-nums">{dimension.score}/100</span>
            </div>
            {dimension.issues === 0 ? (
              <p className="mt-2 text-sm text-muted">Nothing detected in this category.</p>
            ) : (
              <details className="group mt-2 text-sm">
                <summary className="flex cursor-pointer list-none items-center gap-1 text-soft hover:text-text">
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                  {dimension.issues} deduction{dimension.issues > 1 && 's'}
                  {dimension.penalty_points > 100 && ` (${formatPoints(dimension.penalty_points)} penalty points, capped at 100)`}
                </summary>
                <ul className="mt-2 space-y-1.5">
                  {dimension.reasons.map((reason) => (
                    <li key={reason.finding_id} className="flex gap-3">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: SEVERITY[reason.severity].color }} aria-hidden />
                      <span className="min-w-0 flex-1">
                        {reason.title} <span className="text-muted">({reason.phrase})</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{formatPoints(reason.points)} pts</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
