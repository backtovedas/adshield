import { ArrowLeft, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import AuditReport from '../components/AuditReport.jsx'
import { ErrorBanner, Spinner } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../services/api.js'
import { formatDate } from '../utils/format.js'

export default function AuditDetailPage() {
  const { auditId } = useParams()
  const navigate = useNavigate()
  const { data, error, loading, reload } = useApi(() => api.audit(auditId), auditId)
  const [deleteError, setDeleteError] = useState(null)
  const [confirming, setConfirming] = useState(false)

  const remove = async () => {
    try {
      await api.deleteAudit(auditId)
      navigate('/app/history')
    } catch (problem) {
      setDeleteError(problem.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/app/history" className="btn btn-ghost">
          <ArrowLeft className="size-4" aria-hidden />
          Back to history
        </Link>
        {data && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">Audited {formatDate(data.created_at)}</span>
            <Link to="/app/audit" state={{ text: data.text, autoRun: true }} className="btn btn-ghost">
              <RotateCcw className="size-4" aria-hidden />
              Audit again
            </Link>
            {confirming ? (
              <>
                <button type="button" className="btn btn-danger" onClick={remove}>
                  Yes, delete
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>
                  Keep
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => setConfirming(true)}>
                Delete
              </button>
            )}
          </div>
        )}
      </div>
      {deleteError && <ErrorBanner message={deleteError} />}
      {loading && <Spinner label="Loading audit" />}
      {error && <ErrorBanner message={error} onRetry={reload} />}
      {data && !loading && <AuditReport key={data.id} result={data} />}
    </div>
  )
}
