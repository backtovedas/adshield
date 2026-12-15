import SampleAd from '../components/SampleAd.jsx'
import { ErrorBanner, Spinner } from '../components/ui.jsx'
import { useApi } from '../hooks/useApi.js'
import { api } from '../services/api.js'

export default function SamplesPage() {
  const { data, error, loading, reload } = useApi(api.samples)
  return (
    <div>
      <p className="mb-5 max-w-2xl text-soft">Fictional ads that cover different tricks. Each one is analysed live by the same engine as your own text.</p>
      {loading && <Spinner label="Loading samples" />}
      {error && <ErrorBanner message={error} onRetry={reload} />}
      {data && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.map((sample) => (
            <SampleAd key={sample.id} sample={sample} />
          ))}
        </div>
      )}
    </div>
  )
}
