import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { RISK, SEVERITY } from '../utils/risk.js'
import { Card } from './ui.jsx'

function CopyQuestions({ questions }) {
  const [state, setState] = useState('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(questions.map((q, i) => `${i + 1}. ${q}`).join('\n'))
      setState('copied')
    } catch {
      setState('failed') // clipboard needs https or localhost
    }
    setTimeout(() => setState('idle'), 2000)
  }
  return (
    <button type="button" className="btn btn-ghost !py-1.5 text-sm" onClick={copy}>
      {state === 'copied' ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select and copy manually' : 'Copy questions'}
    </button>
  )
}

export default function Advisory({ advisory, level }) {
  const { final_recommendation: final } = advisory
  return (
    <Card>
      <h2 className="text-xl font-bold">Advice before you buy</h2>
      <p className="mt-2 max-w-3xl">{advisory.overall_assessment}</p>

      <div className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Main suspicious elements</h3>
          {advisory.suspicious_elements.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No suspicious wording patterns were detected.</p>
          ) : (
            <ul className="mt-2 space-y-2.5 text-[0.95rem]">
              {advisory.suspicious_elements.map((item) => (
                <li key={item.finding_id} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 rounded-full" style={{ background: SEVERITY[item.severity].color }} aria-hidden />
                  <span className="min-w-0">
                    <span className="font-semibold break-words">{item.title}:</span> {item.explanation}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="font-semibold">Claims needing verification</h3>
          {advisory.unverified_claims.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No separate unverified claims were identified.</p>
          ) : (
            <ul className="mt-2 space-y-2.5 text-[0.95rem]">
              {advisory.unverified_claims.map((item) => (
                <li key={item.finding_id} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 rounded-full" style={{ background: SEVERITY[item.severity].color }} aria-hidden />
                  <span className="min-w-0">
                    <span className="font-semibold break-words">{item.title}:</span> {item.explanation}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Questions to ask the seller</h3>
            <CopyQuestions questions={advisory.seller_questions} />
          </div>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[0.95rem]">
            {advisory.seller_questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="font-semibold">Verify before payment</h3>
          <ul className="mt-2 space-y-2 text-[0.95rem]">
            {advisory.verify_before_payment.map((item) => (
              <li key={item}>
                <label className="flex cursor-pointer gap-3">
                  <input type="checkbox" className="peer mt-1 size-4 shrink-0 accent-accent" />
                  <span className="peer-checked:text-muted peer-checked:line-through">{item}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">Suggested precautions</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.95rem]">
            {advisory.precautions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sunken mt-7 rounded-none border-l-4 px-5 py-4" style={{ borderLeftColor: RISK[level].color }}>
        <h3 className="text-lg font-bold">Final recommendation: {final.action}</h3>
        <p className="mt-1 text-soft">{final.text}</p>
      </div>
    </Card>
  )
}
