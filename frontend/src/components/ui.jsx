import { CircleAlert, LoaderCircle } from 'lucide-react'

import { RISK, SEVERITY } from '../utils/risk.js'

export function Card({ className = '', ...props }) {
  return <section className={`glass p-5 sm:p-6 ${className}`} {...props} />
}

export function RiskBadge({ level }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${RISK[level].badge}`}>{RISK[level].label}</span>
}

export function SeverityBadge({ severity }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SEVERITY[severity].badge}`}>
      {SEVERITY[severity].label}
    </span>
  )
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-soft">
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      {label}
    </div>
  )
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-high/45 bg-high/12 px-4 py-3 text-sm">
      <CircleAlert className="size-5 shrink-0 text-high" aria-hidden />
      <p className="min-w-0 flex-1">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function Toggle({ checked, onChange, disabled, label, hint }) {
  return (
    <label className={`relative flex items-start gap-3 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-white/15 transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-violet peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-[#a48bff]"
      />
      <span className="text-sm">
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-muted">{hint}</span>}
      </span>
    </label>
  )
}
