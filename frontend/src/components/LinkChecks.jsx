import { ExternalLink, Link2, ShieldAlert } from 'lucide-react'

import { RISK } from '../utils/risk.js'
import { Card } from './ui.jsx'

const VERDICT = {
  suspicious: { label: 'Suspicious signals', color: RISK.high.color },
  unverified: { label: 'Not verified', color: RISK.medium.color },
  clear: { label: 'No obvious red flags', color: RISK.low.color },
}

export default function LinkChecks({ links = [] }) {
  if (!links.length) return null
  return (
    <Card>
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Link2 className="size-5" aria-hidden />
        Links found in the ad
      </h2>
      <p className="mt-2 text-sm text-soft">
        Links are checked for visible URL red flags only. AdShield does <span className="font-semibold text-text">not</span> open/browse links or verify the real website content/ownership.
        Never trust authenticity from the ad alone.
      </p>

      <div className="mt-4 space-y-4">
        {links.map((link) => {
          const v = VERDICT[link.verdict] || VERDICT.unverified
          return (
            <div key={link.url} className="rounded-xl border border-line bg-black/20 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold break-all">
                    <ExternalLink className="size-4 shrink-0 text-muted" aria-hidden />
                    {link.url}
                  </p>
                  <p className="mt-1 text-sm text-muted">Domain: {link.domain}</p>
                </div>
                <span className="rounded-full border px-2.5 py-1 text-xs font-semibold" style={{ borderColor: `${v.color}66`, color: v.color, background: `${v.color}14` }}>
                  {v.label}
                </span>
              </div>

              <p className="mt-3 text-sm">{link.summary}</p>

              {link.signals?.length > 0 && (
                <ul className="mt-3 space-y-2 text-sm">
                  {link.signals.map((signal, i) => (
                    <li key={`${link.url}-${i}`} className="flex gap-2">
                      <ShieldAlert className="mt-0.5 size-4 shrink-0" style={{ color: v.color }} aria-hidden />
                      <span><span className="font-medium">{signal.label}:</span> {signal.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
