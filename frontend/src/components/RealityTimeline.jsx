import { RISK, riskFromScore, SEVERITY } from '../utils/risk.js'
import { Card, SeverityBadge } from './ui.jsx'

/** Trust left after a step. The pale part is what this step took away. */
function TrustMeter({ score, lost }) {
  return (
    <div className="flex items-center gap-2" title={`Trust score after this step: ${score}`}>
      <div aria-hidden className="relative h-1.5 w-28 overflow-hidden rounded-full sm:w-40" style={{ background: 'var(--color-track)' }}>
        <div className="absolute inset-y-0" style={{ background: 'var(--color-skeleton)', left: `${score}%`, width: `${lost}%` }} />
        <div className="absolute inset-y-0 left-0" style={{ width: `${score}%`, background: RISK[riskFromScore(score)].color }} />
      </div>
      <span className="w-8 text-right text-sm font-semibold tabular-nums">{score}</span>
    </div>
  )
}

/** Signature feature: the ad's tactics in reading order, with trust draining step by step. */
export default function RealityTimeline({ timeline, onSelect }) {
  return (
    <Card>
      <h2 className="text-xl font-bold">Ad Reality Check Timeline</h2>
      <p className="mt-1 max-w-2xl text-sm text-soft">
        The tactics in the order you meet them. Each step shows what it did to the trust score, starting from 100.
      </p>

      {timeline.length === 0 ? (
        <p className="mt-5 text-soft">No pressure tactics or doubtful claims were found, so there is nothing to step through.</p>
      ) : (
        <ol className="mt-6">
          {timeline.map((step, index) => (
            <li key={step.finding_id} className="relative flex gap-4 pb-6 last:pb-0">
              {index < timeline.length - 1 && <span aria-hidden className="absolute top-9 bottom-1 left-4 w-px bg-line" />}
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold"
                style={{ borderColor: SEVERITY[step.severity].color }}
              >
                {step.step}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <button type="button" className={`mark mark-${step.severity} text-left font-semibold break-words`} onClick={() => onSelect(step.finding_id)}>
                    {step.phrase}
                  </button>
                  <SeverityBadge severity={step.severity} />
                </div>
                <p className="mt-1.5 text-[0.95rem]">
                  <span className="font-semibold">{step.tactic}.</span> {step.title}. {step.explanation}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <span>{step.points_lost > 0 ? `Trust −${step.points_lost}` : 'No extra loss: earlier claims already hold the score here'}</span>
                  <TrustMeter score={step.score_after} lost={step.points_lost} />
                  {step.scope === 'ad' && <span>Effect of the ad as a whole</span>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
