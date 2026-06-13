// lib/workflow/executor.ts
import { getApiById, type ApiDefinition } from '@/lib/registry/apis'
import type { Workflow, WorkflowRunResult } from '@/types'

// --- Tiny JSON path resolver --------------------------------------------
// Supports: "a.b.c", "a[0].b", "{dynamicKey}.c" where {dynamicKey} is replaced
// from the supplied `dynamicKeys` map, and "$root" for the whole payload.
function resolvePath(obj: unknown, path: string, dynamicKeys: Record<string, string> = {}): unknown {
  if (path === '$root') return obj

  // Replace {placeholders} with values from dynamicKeys
  const resolvedPath = path.replace(/\{(\w+)\}/g, (_, key) => dynamicKeys[key] ?? key)

  const tokens = resolvedPath
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean)

  let current: unknown = obj
  for (const token of tokens) {
    if (current == null) return undefined
    current = (current as Record<string, unknown>)[token]
  }
  return current
}

// --- Template resolver ----------------------------------------------------
// Resolves "{{input.city}}" and "{{steps.step1.temperature}}" style templates
// against the current run context.
type RunContext = {
  input: Record<string, unknown>
  steps: Record<string, Record<string, unknown>>
}

function resolveTemplate(value: string | number | boolean, ctx: RunContext): string | number | boolean {
  if (typeof value !== 'string') return value
  const match = value.match(/^\{\{(.+)\}\}$/)
  if (!match) return value

  const path = match[1].trim() // e.g. "input.city" or "steps.step1.temperature"
  const parts = path.split('.')
  const [root, ...rest] = parts

  if (root === 'input') {
    return (ctx.input as Record<string, unknown>)[rest.join('.')] as string | number | boolean
  }
  if (root === 'steps') {
    const [stepId, ...fieldParts] = rest
    const stepOutput = ctx.steps[stepId] || {}
    return stepOutput[fieldParts.join('.')] as string | number | boolean
  }
  return value
}

// --- Single API call --------------------------------------------------------
async function callApi(
  api: ApiDefinition,
  resolvedInputs: Record<string, string | number | boolean>
): Promise<unknown> {
  let path = api.path
  const query = new URLSearchParams()
  const dynamicKeys: Record<string, string> = {}

  for (const param of api.params) {
    const value = resolvedInputs[param.name] ?? param.default
    if (value === undefined || value === null) continue

    const placeholder = `{${param.name}}`
    if (path.includes(placeholder)) {
      path = path.replace(placeholder, String(value))
      dynamicKeys[param.name] = String(value)
    } else {
      query.set(param.name, String(value))
      dynamicKeys[param.name] = String(value)
    }
  }

  const url = `${api.baseUrl}${path}${query.toString() ? `?${query.toString()}` : ''}`

  const res = await fetch(url, {
    method: api.method,
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error(`${api.name} responded with ${res.status} ${res.statusText}`)
  }

  const contentType = res.headers.get('content-type') || ''
  let body: unknown
  if (contentType.includes('application/json')) {
    body = await res.json()
  } else {
    body = await res.text()
  }

  // Extract declared output fields using the api's output map
  const outputs: Record<string, unknown> = {}
  for (const field of api.outputFields) {
    outputs[field.key] = resolvePath(body, field.path, dynamicKeys)
  }
  return outputs
}

// --- AI summary step ---------------------------------------------------------
async function runAiSummary(promptTemplate: string, ctx: RunContext): Promise<string> {
  // Resolve {{...}} placeholders inside the prompt text itself
  const prompt = promptTemplate.replace(/\{\{(.+?)\}\}/g, (_, expr) => {
    const resolved = resolveTemplate(`{{${expr.trim()}}}`, ctx)
    return resolved === undefined ? '' : String(resolved)
  })

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return `(AI summary skipped — no OPENAI_API_KEY configured)\n\nPrompt would have been:\n${prompt}`
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a concise assistant that summarizes data for an end user.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 300,
    }),
  })

  if (!res.ok) {
    throw new Error(`AI summary request failed: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content?.trim() ?? ''
}

// --- Main executor -----------------------------------------------------------
export async function runWorkflow(
  workflow: Workflow,
  input: Record<string, unknown>
): Promise<WorkflowRunResult> {
  const startedAt = new Date().toISOString()
  const ctx: RunContext = { input, steps: {} }
  const errors: Record<string, string> = {}

  for (const step of workflow.steps) {
    const api = getApiById(step.apiId)
    if (!api) {
      errors[step.id] = `Unknown API: ${step.apiId}`
      continue
    }

    const resolvedInputs: Record<string, string | number | boolean> = {}
    for (const [key, val] of Object.entries(step.inputs)) {
      resolvedInputs[key] = resolveTemplate(val, ctx)
    }

    try {
      const result = await callApi(api, resolvedInputs)
      ctx.steps[step.id] = result as Record<string, unknown>
    } catch (err) {
      errors[step.id] = err instanceof Error ? err.message : 'Unknown error'
      ctx.steps[step.id] = {}
    }
  }

  let aiSummary: string | undefined
  if (workflow.aiSummary?.enabled) {
    try {
      aiSummary = await runAiSummary(workflow.aiSummary.prompt, ctx)
    } catch (err) {
      errors['aiSummary'] = err instanceof Error ? err.message : 'Unknown AI error'
    }
  }

  const outputs: Record<string, unknown> = {}
  for (const out of workflow.outputs) {
    if (out.source.startsWith('{{ai.')) {
      outputs[out.label] = aiSummary
    } else {
      outputs[out.label] = resolveTemplate(out.source, ctx)
    }
  }

  return {
    workflowId: workflow.id,
    startedAt,
    finishedAt: new Date().toISOString(),
    stepResults: ctx.steps,
    aiSummary,
    outputs,
    errors: Object.keys(errors).length ? errors : undefined,
  }
}
