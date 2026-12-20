import { useState } from 'react'

import { SEVERITY } from '../utils/risk.js'

// The notes mirror the findings the rule engine actually gives for this ad.
const NOTES = {
  discount: {
    severity: 'high',
    label: 'High risk',
    title: 'Unusually deep discount',
    text: 'A 90% cut is a reason to compare the price history, not a reason to rush.',
  },
  stock: {
    severity: 'medium',
    label: 'Medium risk',
    title: 'Very low stock count',
    text: 'The ad gives you no way to check this number. Treat it as pressure, not proof.',
  },
  timer: {
    severity: 'high',
    label: 'High risk',
    title: 'Deadline in minutes',
    text: 'A real offer can name the date and time it ends. “5 minutes” is designed to rush you.',
  },
  expert: {
    severity: 'verify',
    label: 'Needs verification',
    title: 'Unnamed expert endorsement',
    text: 'Which doctor? Which qualification? The ad does not say.',
  },
}

export default function HeroSpecimen() {
  const [active, setActive] = useState('discount')
  const note = NOTES[active]

  const mark = (id, children) => (
    <button
      type="button"
      onClick={() => setActive(id)}
      onMouseEnter={() => setActive(id)}
      aria-pressed={active === id}
      className={`mark mark-${NOTES[id].severity} ${active === id ? 'mark-selected' : ''} text-left font-semibold`}
    >
      {children}
    </button>
  )

  return (
    <figure className="w-full">
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-sunken px-4 py-2.5 text-xs text-muted">
          <span>Sample advertisement</span>
          <span>4 findings</span>
        </div>
        <div className="bg-[#fffdf8] p-5 text-ink sm:p-6">
          <p className="font-display text-xl font-semibold">Midnight Sale</p>
          <p className="font-display mt-1 text-[2.6rem] leading-tight font-semibold sm:text-[3rem]">
            {mark('discount', '90% OFF')}
          </p>
          <p className="mt-2 text-base font-medium">Smart Ultra Watch · ₹999</p>
          <p className="mt-4 text-[0.98rem] leading-[2]">
            {mark('stock', 'Only 2 left in stock!')}
            <br />
            {mark('timer', 'Offer ends in 5 minutes')}
            <br />
            {mark('expert', 'Doctor recommended')} for fitness
          </p>
        </div>
      </div>
      <figcaption className="panel mt-3 border-l-4 p-4" style={{ borderLeftColor: SEVERITY[note.severity].color }} aria-live="polite">
        <p className="text-xs font-bold tracking-wide" style={{ color: SEVERITY[note.severity].color }}>
          {note.label}
        </p>
        <p className="mt-1 font-display text-lg font-semibold">{note.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-soft">{note.text}</p>
      </figcaption>
      <p className="mt-3 text-center text-xs text-muted">Select a highlighted phrase to read its audit note.</p>
    </figure>
  )
}
