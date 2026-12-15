import { ScanSearch } from 'lucide-react'
import { Link } from 'react-router-dom'

import { RiskBadge } from './ui.jsx'

/** A sample shown the way it would reach a shopper: as a printed ad. */
export default function SampleAd({ sample }) {
  const [headline, ...rest] = sample.text.split('\n')
  return (
    <article className="glass flex flex-col p-3">
      <div className="flex-1 rounded-lg bg-[#f7f8ff] p-4 text-[#151a38]">
        <p className="font-display text-xl leading-tight font-extrabold break-words" style={{ fontStretch: '80%' }}>
          {headline}
        </p>
        <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{rest.join('\n')}</p>
      </div>
      <div className="px-2 pt-4 pb-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{sample.title}</h3>
          <span className="flex items-center gap-2 text-xs text-muted">
            Expected <RiskBadge level={sample.expected_risk} />
          </span>
        </div>
        <p className="mt-1 text-sm text-soft">{sample.description}</p>
        <Link to="/app/audit" state={{ text: sample.text, autoRun: true, fresh: sample.id }} className="btn btn-primary mt-3 w-full">
          <ScanSearch className="size-4" aria-hidden />
          Audit this ad
        </Link>
      </div>
    </article>
  )
}
