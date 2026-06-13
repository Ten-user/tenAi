// lib/ai/planner.ts
import { API_REGISTRY } from '@/lib/registry/apis'
import type { Workflow } from '@/types'
import { EXAMPLE_WORKFLOWS } from '@/lib/workflow/examples'

const SYSTEM_PROMPT = `You are "API Alchemist", an AI that designs no-code automations by
combining free public APIs. You will be given a short natural-language idea
from a user, plus a JSON catalog of available APIs (id, params, and output
fields). Respond with ONLY valid JSON matching this TypeScript type, and
nothing else (no markdown fences, no commentary):

type Workflow = {
  id: string;            // kebab-case slug derived from the name
  name: string;          // short product-style name
  description: string;   // one sentence description
  inputs: { name: string; label: string; type: "string" | "number" | "boolean"; required?: boolean; placeholder?: string }[];
  steps: { id: string; apiId: string; label: string; inputs: Record<string, string | number | boolean> }[];
  aiSummary?: { enabled: boolean; prompt: string };
  outputs: { label: string; source: string }[];
  isPublic: boolean;
  isPaid: boolean;
}

Rules:
- Only use "apiId" values that exist in the provided catalog.
- Reference earlier step outputs using "{{steps.<stepId>.<outputKey>}}" and
  user inputs using "{{input.<fieldName>}}".
- Keep workflows to 1-4 steps.
- Always include at least one output.
- Prefer enabling aiSummary when the result benefits from a natural-language wrap-up.`

export async function generateWorkflowFromPrompt(idea: string): Promise<Workflow> {
  const apiKey = process.env.OPENAI_API_KEY

  // Fallback: no API key configured — return a relevant canned example so the
  // Studio still demonstrates the full experience end-to-end.
  if (!apiKey) {
    return pickFallbackWorkflow(idea)
  }

  const catalog = API_REGISTRY.map((a) => ({
    id: a.id,
    name: a.name,
    category: a.category,
    params: a.params,
    outputFields: a.outputFields.map((f) => ({ key: f.key, description: f.description })),
  }))

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `API catalog:\n${JSON.stringify(catalog)}\n\nUser idea: ${idea}`,
        },
      ],
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    throw new Error(`AI planner request failed: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()
  const raw = data.choices?.[0]?.message?.content ?? '{}'

  let parsed: Partial<Workflow>
  try {
    parsed = JSON.parse(raw)
  } catch {
    return pickFallbackWorkflow(idea)
  }

  if (!parsed.id || !Array.isArray(parsed.steps)) {
    return pickFallbackWorkflow(idea)
  }

  return {
    ...parsed,
    isPublic: parsed.isPublic ?? false,
    isPaid: parsed.isPaid ?? false,
    aiSummary: parsed.aiSummary ?? { enabled: false, prompt: '' },
  } as Workflow
}

function pickFallbackWorkflow(idea: string): Workflow {
  const lower = idea.toLowerCase()
  const found = EXAMPLE_WORKFLOWS.find((w) =>
    w.name.toLowerCase().split(' ').some((word) => lower.includes(word))
  )
  return found ?? EXAMPLE_WORKFLOWS[0]
}
