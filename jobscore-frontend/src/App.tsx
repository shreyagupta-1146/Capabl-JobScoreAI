import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { ToastProvider } from '@/components/ui/Toast'
import { SkeletonCard } from '@/components/ui/Skeleton'

const LandingPage = lazy(() => import('@/routes/LandingPage'))
const AnalysisPage = lazy(() => import('@/routes/AnalysisPage'))
const DashboardPage = lazy(() => import('@/routes/DashboardPage'))
const NotFound = lazy(() => import('@/routes/NotFound'))

function PageLoader() {
  return (
    <div className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-6">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Navbar />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/analyze/:jobId" element={<AnalysisPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ToastProvider>
  )
}
