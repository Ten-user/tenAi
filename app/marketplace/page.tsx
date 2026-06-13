// app/marketplace/page.tsx
import { SiteHeader } from '@/components/site-header'
import { CardHover, Badge } from '@/components/ui/card'
import { EXAMPLE_WORKFLOWS } from '@/lib/workflow/examples'
import { Play, Zap, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export default function MarketplacePage() {
  const workflows = [...EXAMPLE_WORKFLOWS].sort((a, b) => (b.runCount ?? 0) - (a.runCount ?? 0))

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <SiteHeader active="/marketplace" />

      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            <span className="neon-text">Marketplace</span> — Tools Built by the Community
          </h1>
          <p className="text-gray-400 max-w-2xl">
            Run published tools instantly, remix them in the Studio, or publish your own and start
            earning per run.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workflows.map((wf) => (
            <CardHover key={wf.id}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {wf.isPaid ? (
                    <Badge tone="warn">${((wf.pricePerRunCents ?? 0) / 100).toFixed(2)} / run</Badge>
                  ) : (
                    <Badge tone="success">Free</Badge>
                  )}
                  <Badge tone="info">{wf.steps.length} step{wf.steps.length > 1 ? 's' : ''}</Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {wf.runCount?.toLocaleString()} runs
                </div>
              </div>
              <h3 className="font-semibold text-lg mb-1">{wf.name}</h3>
              <p className="text-sm text-gray-400 mb-5">{wf.description}</p>
              <div className="flex items-center gap-3">
                <Link
                  href={`/studio?example=${wf.id}`}
                  className="btn-primary text-sm py-2 flex items-center gap-2"
                >
                  <Play className="w-3.5 h-3.5" /> Run Tool
                </Link>
                <Link href={`/studio?example=${wf.id}&remix=1`} className="btn-ghost text-sm py-2 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5" /> Remix
                </Link>
              </div>
            </CardHover>
          ))}
        </div>
      </section>
    </main>
  )
}
