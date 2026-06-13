// app/dashboard/page.tsx
import { SiteHeader } from '@/components/site-header'
import { Card, CardHover, Badge } from '@/components/ui/card'
import { EXAMPLE_WORKFLOWS } from '@/lib/workflow/examples'
import { Activity, DollarSign, Workflow as WorkflowIcon, Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'

// In a real deployment these would come from Supabase, scoped to the signed-in user.
// They're hard-coded here so the dashboard is fully explorable without auth configured.
const MY_WORKFLOWS = EXAMPLE_WORKFLOWS.slice(0, 3)

const STATS = [
  { label: 'Total Runs (30d)', value: '2,381', icon: Activity, accent: 'text-cyan-300' },
  { label: 'Active Tools', value: String(MY_WORKFLOWS.length), icon: WorkflowIcon, accent: 'text-purple-300' },
  { label: 'Estimated Earnings', value: '$11.92', icon: DollarSign, accent: 'text-emerald-300' },
]

export default function DashboardPage() {
  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <SiteHeader active="/dashboard" />

      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome back, <span className="neon-text">Alchemist</span>
            </h1>
            <p className="text-gray-400">Here's how your tools are performing.</p>
          </div>
          <Link href="/studio" className="btn-primary flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" /> Build a new tool
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {STATS.map((s) => (
            <Card key={s.label}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{s.label}</span>
                <s.icon className={`w-5 h-5 ${s.accent}`} />
              </div>
              <div className="text-3xl font-bold mt-2">{s.value}</div>
            </Card>
          ))}
        </div>

        <h2 className="text-xl font-semibold mb-4">Your Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {MY_WORKFLOWS.map((wf) => (
            <CardHover key={wf.id}>
              <div className="flex items-center justify-between mb-3">
                <Badge tone={wf.isPaid ? 'warn' : 'success'}>{wf.isPaid ? 'Paid' : 'Free'}</Badge>
                <span className="text-xs text-gray-500">{wf.runCount?.toLocaleString()} runs</span>
              </div>
              <h3 className="font-semibold mb-1">{wf.name}</h3>
              <p className="text-sm text-gray-400 mb-4 line-clamp-2">{wf.description}</p>
              <Link
                href={`/studio?example=${wf.id}`}
                className="text-cyan-300 hover:text-cyan-200 text-sm flex items-center gap-1 font-medium"
              >
                Open in Studio <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHover>
          ))}

          <Link
            href="/studio"
            className="glass border-dashed border-2 border-white/10 hover:border-cyan-500/50 p-6 flex flex-col items-center justify-center text-center gap-2 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
              <Plus className="w-5 h-5 text-cyan-300" />
            </div>
            <span className="font-medium">New Tool</span>
            <span className="text-xs text-gray-500">Describe an idea and let AI build it</span>
          </Link>
        </div>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-3 text-sm">
            {[
              ['City Weather + Vibe Report', 'ran successfully', '2 min ago'],
              ['Name Profile Generator', 'ran successfully', '17 min ago'],
              ['Crypto + FX Snapshot', 'earned $0.05', '1 hour ago'],
              ['Daily Motivation Card', 'ran successfully', '3 hours ago'],
            ].map(([name, action, time]) => (
              <div key={`${name}-${time}`} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
                <div>
                  <span className="font-medium">{name}</span>{' '}
                  <span className="text-gray-500">{action}</span>
                </div>
                <span className="text-gray-500">{time}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  )
}
