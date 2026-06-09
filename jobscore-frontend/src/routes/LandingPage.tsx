import { Hero } from '@/components/landing/Hero'
import { MetricsBand } from '@/components/landing/MetricsBand'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { FeatureRow } from '@/components/landing/FeatureRow'
import { Footer } from '@/components/layout/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Hero />
      <MetricsBand />
      <HowItWorks />
      <FeatureRow />
      <Footer />
    </div>
  )
}
