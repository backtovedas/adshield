import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'

import AppLayout from './components/AppLayout.jsx'
import { Spinner } from './components/ui.jsx'
import AuditDetailPage from './pages/AuditDetailPage.jsx'
import AuditPage from './pages/AuditPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import Landing from './pages/Landing.jsx'
import NotFound from './pages/NotFound.jsx'
import SamplesPage from './pages/SamplesPage.jsx'

// Charts are the heaviest dependency, so the dashboard loads on demand.
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))

function ScrollToTop() {
  const { pathname } = useLocation()
  // Braces matter: newer Chrome returns a Promise from scrollTo, and an effect must not return it.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<AuditPage />} />
          <Route path="audit" element={<AuditPage />} />
          <Route
            path="dashboard"
            element={
              <Suspense fallback={<Spinner label="Loading dashboard" />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route path="history" element={<HistoryPage />} />
          <Route path="audits/:auditId" element={<AuditDetailPage />} />
          <Route path="samples" element={<SamplesPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="*" element={<NotFound standalone />} />
      </Routes>
    </>
  )
}
