import { FileText, Image, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { formatDate } from '../utils/format.js'
import { RiskBadge } from './ui.jsx'

function DeleteButton({ onConfirm, title }) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button type="button" className="rounded-lg p-2 text-muted hover:bg-white/10 hover:text-high" onClick={() => setAsking(true)} aria-label={`Delete audit: ${title}`}>
        <Trash2 className="size-4" />
      </button>
    )
  }
  return (
    <span className="flex gap-1">
      <button type="button" className="btn btn-danger !px-2 !py-1 text-xs" onClick={onConfirm}>
        Delete
      </button>
      <button type="button" className="btn btn-ghost !px-2 !py-1 text-xs" onClick={() => setAsking(false)}>
        Keep
      </button>
    </span>
  )
}

export default function HistoryTable({ items, onDelete }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const Icon = item.source_type === 'image' ? Image : FileText
        return (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <Icon className="size-4 shrink-0 text-muted" aria-label={item.source_type === 'image' ? 'Image audit' : 'Text audit'} />
            <Link to={`/app/audits/${item.id}`} className="min-w-0 flex-1 rounded hover:text-white">
              <span className="block truncate font-medium">{item.title}</span>
              <span className="block text-xs text-muted">
                {formatDate(item.created_at)}, {item.findings_count} to check{item.ai_used && ', AI assisted'}
              </span>
            </Link>
            <span className="w-8 text-right font-display text-lg font-bold tabular-nums">{item.trust_score}</span>
            <span className="hidden w-28 sm:block">
              <RiskBadge level={item.risk_level} />
            </span>
            {onDelete && <DeleteButton title={item.title} onConfirm={() => onDelete(item.id)} />}
          </li>
        )
      })}
    </ul>
  )
}
