import { formatPoints } from '../utils/format.js'
import { STATUS } from '../utils/risk.js'
import { SeverityBadge } from './ui.jsx'

function Row({ term, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-muted">{term}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  )
}

/** Explains whichever highlighted phrase is selected. */
export default function FindingDetail({ finding, signal }) {
  if (signal) {
    return (
      <div aria-live="polite">
        <SeverityBadge severity="clear" />
        <p className="mt-3 font-display text-lg font-bold break-words">“{signal.phrase}”</p>
        <dl className="mt-3 space-y-3 text-[0.95rem]">
          <Row term={signal.kind === 'consistent' ? 'Verified from the ad’s own numbers' : 'Stated in the ad'}>{signal.title}</Row>
          <Row term="Keep in mind">{signal.note}</Row>
        </dl>
      </div>
    )
  }
  if (!finding) {
    return (
      <div aria-live="polite">
        <SeverityBadge severity="clear" />
        <p className="mt-3 text-soft">No suspicious pattern was detected in this part of the ad. That does not mean the claim has been verified.</p>
      </div>
    )
  }
  return (
    <div aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={finding.severity} />
        <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-soft">{STATUS[finding.status]}</span>
        {finding.source === 'ai' && <span className="badge-ai inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold">Found by AI</span>}
      </div>
      {/* Whole-ad findings already arrive as quoted phrases joined with "+". */}
      <p className="mt-3 font-display text-lg font-bold break-words">{finding.start === null ? finding.phrase : `“${finding.phrase}”`}</p>
      <dl className="mt-3 space-y-3 text-[0.95rem]">
        <Row term="Risk category">
          {finding.category}: {finding.title}
        </Row>
        <Row term="Why it is flagged">{finding.why}</Row>
        <Row term="What it means for you">{finding.consumer_explanation}</Row>
        <Row term="Ask the seller">{finding.question}</Row>
        {finding.also.length > 0 && (
          <Row term="Also noted">
            <ul className="list-disc pl-5">
              {finding.also.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </Row>
        )}
      </dl>
      <p className="mt-3 text-xs text-muted">
        {formatPoints(finding.points)} penalty points in {finding.category.toLowerCase()}
      </p>
    </div>
  )
}
