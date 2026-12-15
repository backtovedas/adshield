import { useState } from 'react'

// An illustration of the real output: these are the findings the rule engine gives for this ad.
const NOTES = {
  discount: { color: '#f0436a', label: 'High risk', title: 'Unusually deep discount', text: 'A 90% cut grabs attention. What did it really sell for last month?' },
  stock: { color: '#f97316', label: 'Medium risk', title: 'Very low stock count', text: 'You cannot check this number from the ad. Do not let it rush you.' },
  timer: { color: '#f0436a', label: 'High risk', title: 'Deadline in minutes', text: 'A real offer can tell you the date and time it ends.' },
  expert: { color: '#facc15', label: 'Needs verification', title: 'Unnamed expert endorsement', text: 'Which doctor? Nobody is named.' },
}
const TINTS = { discount: 'rgb(240 67 106 / 0.45)', stock: 'rgb(249 115 22 / 0.45)', timer: 'rgb(240 67 106 / 0.45)', expert: 'rgb(250 204 21 / 0.6)' }

export default function HeroSpecimen() {
  const [active, setActive] = useState('discount')
  const note = NOTES[active]

  const mark = (id, children, order) => (
    <button
      type="button"
      onClick={() => setActive(id)}
      onMouseEnter={() => setActive(id)}
      aria-pressed={active === id}
      className={`rounded-sm bg-no-repeat px-1 ${active === id ? 'ring-2 ring-[#151a38]' : ''}`}
      style={{
        backgroundImage: `linear-gradient(${TINTS[id]}, ${TINTS[id]})`,
        animation: `swipe 0.55s ${0.35 + order * 0.35}s ease-out both`,
      }}
    >
      {children}
    </button>
  )

  return (
    <figure className="mx-auto w-full max-w-md">
      <div className="rotate-[-1.4deg] rounded-xl bg-[#f7f8ff] p-6 text-[#151a38] shadow-[0_40px_90px_-30px_rgb(61_90_255/0.75)] sm:p-7">
        <p className="font-display text-2xl font-extrabold" style={{ fontStretch: '75%' }}>
          Midnight Mega Sale
        </p>
        <p className="font-display mt-1 text-[3.4rem] leading-[0.95] font-extrabold sm:text-7xl" style={{ fontStretch: '75%' }}>
          {mark('discount', '90% OFF', 0)}
        </p>
        <p className="mt-3 text-lg font-semibold">SmartX Ultra Watch at just ₹999</p>
        <p className="mt-3 text-lg leading-loose">
          {mark('stock', 'Only 2 left in stock!', 1)}
          <br />
          {mark('timer', 'Offer ends in 5 minutes', 2)}
          <br />
          {mark('expert', 'Doctor recommended', 3)} for fitness
        </p>
      </div>
      <figcaption className="relative -mt-3 ml-4 rounded-2xl border border-line bg-panel p-4 shadow-2xl sm:ml-10" style={{ borderLeft: `4px solid ${note.color}` }} aria-live="polite">
        <p className="text-sm font-semibold" style={{ color: note.color }}>
          {note.label}
        </p>
        <p className="font-semibold">{note.title}</p>
        <p className="text-sm text-soft">{note.text}</p>
      </figcaption>
      <p className="mt-2 text-center text-xs text-muted">Example ad. Select a highlight to read the audit note.</p>
    </figure>
  )
}
