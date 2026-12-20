import { useState } from 'react'
import { Link } from 'react-router-dom'

import HistoryTable from '../components/HistoryTable.jsx'
import { Card, ErrorBanner, Spinner } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../services/api.js'

const PAGE = 10
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'high', label: 'High risk' },
  { value: 'medium', label: 'Medium risk' },
  { value: 'low', label: 'Low risk' },
]

export default function HistoryPage() {
  const [risk, setRisk] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [deleteError, setDeleteError] = useState(null)
  const { data, error, loading, reload } = useApi(() => api.history({ limit, risk }), `${risk}:${limit}`)

  const remove = async (id) => {
    setDeleteError(null)
    try {
      await api.deleteAudit(id)
      await reload()
    } catch (problem) {
      setDeleteError(problem.message)
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by risk level">
        {FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            aria-pressed={risk === filter.value}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${risk === filter.value ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface text-soft hover:bg-sunken'}`}
            onClick={() => {
              setRisk(filter.value)
              setLimit(PAGE)
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="mt-3">
        {error && <ErrorBanner message={error} onRetry={reload} />}
        {deleteError && <ErrorBanner message={deleteError} />}
        {!data && loading && <Spinner label="Loading history" />}
        {data && data.items.length === 0 && (
          <p className="py-10 text-center text-soft">
            {risk ? 'No audits at this risk level. ' : 'No audits yet. '}
            <Link to="/app/audit" className="font-semibold text-accent underline">
              Audit an ad
            </Link>
          </p>
        )}
        {data && data.items.length > 0 && (
          <>
            <HistoryTable items={data.items} onDelete={remove} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <span>
                Showing {data.items.length} of {data.total}
              </span>
              {data.items.length < data.total && limit < 100 && (
                <button type="button" className="btn btn-ghost" onClick={() => setLimit((value) => Math.min(value + PAGE, 100))} disabled={loading}>
                  Load more
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
