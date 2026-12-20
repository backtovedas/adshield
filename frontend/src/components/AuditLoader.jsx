import { Check, LoaderCircle } from 'lucide-react'

import { AUDIT_STEPS } from '../hooks/useAudit.js'
import { Card } from './ui.jsx'

export default function AuditLoader({ step }) {
  return (
    <Card className="grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center" aria-busy="true">
      {/* A page being scanned */}
      <div aria-hidden className="relative mx-auto h-40 w-36 overflow-hidden rounded-lg border border-line bg-sunken p-4">
        {[90, 65, 80, 45, 85, 60, 75].map((width, index) => (
          <div key={index} className="mb-2.5 h-1.5 rounded-full" style={{ width: `${width}%`, background: 'var(--color-skeleton)' }} />
        ))}
        <div className="absolute inset-x-0 h-0.5 bg-accent" style={{ animation: 'scan 1.1s ease-in-out infinite alternate' }} />
      </div>
      <div>
        <h2 className="text-xl font-bold">Auditing the advertisement</h2>
        <ul className="mt-3 space-y-2" aria-live="polite">
          {AUDIT_STEPS.map((label, index) => (
            <li key={label} className={`flex items-center gap-3 ${index > step ? 'text-muted' : index === step ? 'text-text font-medium' : 'text-soft'}`}>
              {index < step ? (
                <Check className="size-4 text-clear" aria-hidden />
              ) : index === step ? (
                <LoaderCircle className="size-4 animate-spin text-blue" aria-hidden />
              ) : (
                <span className="mx-1 size-2 rounded-full" style={{ background: 'var(--color-skeleton)' }} aria-hidden />
              )}
              {label}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
