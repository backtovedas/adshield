import { SEVERITY } from '../utils/risk.js'

export const CLEAR_SENTENCE = 'clear-sentence'

/** The ad with its evidence marked. Spans (not buttons) so long phrases can wrap. */
export default function HighlightedText({ segments, selected, onSelect }) {
  return (
    <p className="text-[1.05rem] leading-[2.15] break-words whitespace-pre-wrap">
      {segments.map((segment, index) => {
        if (!segment.level) return <span key={index}>{segment.text}</span>
        const id = segment.ref ?? CLEAR_SENTENCE
        const select = () => onSelect(id)
        return (
          <span
            key={index}
            role="button"
            tabIndex={0}
            aria-pressed={segment.ref ? selected === id : undefined}
            aria-label={`${SEVERITY[segment.level].label}: ${segment.text}`}
            className={`mark mark-${segment.level} ${segment.ref && selected === id ? 'mark-selected' : ''}`}
            onClick={select}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                select()
              }
            }}
          >
            {segment.text}
          </span>
        )
      })}
    </p>
  )
}

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-soft" aria-label="Highlight colours">
      {Object.entries(SEVERITY).map(([key, value]) => (
        <li key={key}>
          <span className={`mark mark-${key}`}>{value.label}</span>
        </li>
      ))}
    </ul>
  )
}
