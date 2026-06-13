// app/studio/page.tsx
'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { Card, Badge } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EXAMPLE_WORKFLOWS, getExampleById } from '@/lib/workflow/examples'
import { getApiById } from '@/lib/registry/apis'
import type { Workflow, WorkflowRunResult } from '@/types'
import {
  Sparkles,
  Wand2,
  Play,
  Loader2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Rocket,
  Globe,
} from 'lucide-react'

const PROMPT_SUGGESTIONS = [
  'A tool that takes a city and returns the weather plus a fun activity suggestion',
  'Compare the Bitcoin price with a currency exchange rate and summarize it',
  'Turn any first name into a fun AI-generated profile',
  'Give me a daily motivation card based on a random quote and my lucky number',
]

function StudioContent() {
  const params = useSearchParams()
  const [idea, setIdea] = useState('')
  const [generating, setGenerating] = useState(false)
  const [workflow, setWorkflow] = useState<Workflow | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [inputValues, setInputValues] = useState<Record<string, string>>({})
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<WorkflowRunResult | null>(null)
  const [published, setPublished] = useState(false)

  // Load an example workflow if linked from Marketplace / Explore
  useEffect(() => {
    const exampleId = params.get('example')
    if (exampleId) {
      const wf = getExampleById(exampleId)
      if (wf) {
        setWorkflow(wf)
        const defaults: Record<string, string> = {}
        wf.inputs.forEach((i) => (defaults[i.name] = i.placeholder ?? ''))
        setInputValues(defaults)
      }
    }
  }, [params])

  async function generateWorkflow(prompt: string) {
    setGenerating(true)
    setError(null)
    setResult(null)
    setPublished(false)
    try {
      const res = await fetch('/api/ai/generate-workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: prompt }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Generation failed')

      const wf: Workflow = data.workflow
      setWorkflow(wf)
      const defaults: Record<string, string> = {}
      wf.inputs.forEach((i) => (defaults[i.name] = i.placeholder ?? ''))
      setInputValues(defaults)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setGenerating(false)
    }
  }

  async function runWorkflow() {
    if (!workflow) return
    setRunning(true)
    setError(null)
    setResult(null)
    try {
      // Coerce inputs to declared types
      const input: Record<string, unknown> = {}
      for (const field of workflow.inputs) {
        const raw = inputValues[field.name] ?? ''
        if (field.type === 'number') input[field.name] = Number(raw)
        else if (field.type === 'boolean') input[field.name] = raw === 'true'
        else input[field.name] = raw
      }

      const res = await fetch('/api/workflows/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow, input }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Run failed')
      setResult(data.result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setRunning(false)
    }
  }

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <SiteHeader active="/studio" />

      <section className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-sm text-cyan-300 mb-4">
            <Wand2 className="w-4 h-4" /> AI Studio
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Describe it. <span className="neon-text">Watch it build itself.</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            Tell the AI Alchemist what you want — it'll pick the right free APIs, wire up the
            data, and give you a working tool to test instantly.
          </p>
        </div>

        <Card className="mb-6">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="e.g. A tool that takes a city and tells me the weather plus a fun fact..."
            rows={3}
            className="input-field resize-none mb-3"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {PROMPT_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setIdea(s)}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 transition-colors"
                >
                  {s.length > 40 ? s.slice(0, 40) + '…' : s}
                </button>
              ))}
            </div>
            <Button onClick={() => generateWorkflow(idea)} loading={generating} disabled={!idea.trim()}>
              <Sparkles className="w-4 h-4" /> Generate Workflow
            </Button>
          </div>
        </Card>

        {error && (
          <div className="glass border border-red-500/40 p-4 mb-6 flex items-start gap-3 text-sm text-red-300">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {!workflow && !generating && (
          <div className="text-center text-gray-500 py-12">
            <p className="mb-4">No workflow yet — try one of the example tools:</p>
            <div className="flex flex-wrap justify-center gap-3">
              {EXAMPLE_WORKFLOWS.slice(0, 3).map((wf) => (
                <button
                  key={wf.id}
                  onClick={() => {
                    setWorkflow(wf)
                    const defaults: Record<string, string> = {}
                    wf.inputs.forEach((i) => (defaults[i.name] = i.placeholder ?? ''))
                    setInputValues(defaults)
                  }}
                  className="btn-ghost text-sm"
                >
                  {wf.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {workflow && (
          <div className="space-y-6">
            {/* Workflow overview */}
            <Card>
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <h2 className="text-xl font-bold mb-1">{workflow.name}</h2>
                  <p className="text-sm text-gray-400">{workflow.description}</p>
                </div>
                <Badge tone="info">{workflow.steps.length} step{workflow.steps.length > 1 ? 's' : ''}</Badge>
              </div>
            </Card>

            {/* Pipeline visualization */}
            <Card>
              <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">Pipeline</h3>
              <div className="flex flex-col md:flex-row md:items-center gap-3 overflow-x-auto pb-2">
                {workflow.steps.map((step, idx) => {
                  const api = getApiById(step.apiId)
                  return (
                    <div key={step.id} className="flex items-center gap-3 shrink-0">
                      <div className="glass px-4 py-3 min-w-[180px]">
                        <div className="text-xs text-cyan-300 mb-1">{api?.category ?? 'API'}</div>
                        <div className="font-medium text-sm">{step.label}</div>
                        <div className="text-xs text-gray-500 mt-1">{api?.name ?? step.apiId}</div>
                      </div>
                      {idx < workflow.steps.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-gray-600 shrink-0" />
                      )}
                    </div>
                  )
                })}
                {workflow.aiSummary?.enabled && (
                  <>
                    <ArrowRight className="w-4 h-4 text-gray-600 shrink-0" />
                    <div className="glass px-4 py-3 min-w-[180px] neon-border shrink-0">
                      <div className="text-xs text-purple-300 mb-1">AI</div>
                      <div className="font-medium text-sm">Generate summary</div>
                      <div className="text-xs text-gray-500 mt-1">GPT-4o mini</div>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Inputs + Run */}
            <Card>
              <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">Test it</h3>
              {workflow.inputs.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {workflow.inputs.map((field) => (
                    <div key={field.name}>
                      <label className="block text-sm text-gray-400 mb-1">
                        {field.label}
                        {field.required && <span className="text-red-400"> *</span>}
                      </label>
                      <input
                        className="input-field"
                        placeholder={field.placeholder}
                        value={inputValues[field.name] ?? ''}
                        onChange={(e) =>
                          setInputValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
              <Button onClick={runWorkflow} loading={running}>
                <Play className="w-4 h-4" /> Run Workflow
              </Button>
            </Card>

            {/* Results */}
            {result && (
              <Card>
                <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Result
                </h3>
                <div className="space-y-3 mb-4">
                  {workflow.outputs.map((out) => (
                    <div key={out.label} className="border-b border-white/5 pb-3 last:border-0 last:pb-0">
                      <div className="text-xs text-gray-500 mb-1">{out.label}</div>
                      <div className="text-sm">
                        {String((result.outputs as Record<string, unknown>)[out.label] ?? '—')}
                      </div>
                    </div>
                  ))}
                </div>
                {result.errors && (
                  <div className="text-xs text-amber-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      {Object.entries(result.errors).map(([k, v]) => (
                        <div key={k}>
                          <span className="font-medium">{k}:</span> {v}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <details className="mt-4 text-xs text-gray-500">
                  <summary className="cursor-pointer hover:text-gray-300">Raw step data</summary>
                  <pre className="mt-2 overflow-x-auto bg-black/30 rounded-lg p-3">
                    {JSON.stringify(result.stepResults, null, 2)}
                  </pre>
                </details>
              </Card>
            )}

            {/* Publish */}
            <Card className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold mb-1 flex items-center gap-2">
                  <Rocket className="w-4 h-4 text-purple-300" /> Ready to ship it?
                </h3>
                <p className="text-sm text-gray-400">
                  Publish this tool to the Marketplace with its own link and instant API endpoint.
                </p>
              </div>
              <Button variant="primary" onClick={() => setPublished(true)} disabled={!result}>
                <Globe className="w-4 h-4" /> {published ? 'Published ✓' : 'Publish Tool'}
              </Button>
            </Card>
            {published && (
              <div className="text-sm text-emerald-300 text-center">
                🎉 Your tool is live at <span className="underline">api-alchemist.app/t/{workflow.id}</span> and
                callable at <span className="underline">api-alchemist.app/api/t/{workflow.id}</span>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

export default function StudioPage() {
  return (
    <Suspense fallback={null}>
      <StudioContent />
    </Suspense>
  )
}
