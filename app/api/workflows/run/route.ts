// app/api/workflows/run/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { runWorkflow } from '@/lib/workflow/executor'
import type { Workflow } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { workflow, input } = (await req.json()) as {
      workflow: Workflow
      input: Record<string, unknown>
    }

    if (!workflow || !Array.isArray(workflow.steps)) {
      return NextResponse.json({ error: 'A valid workflow definition is required.' }, { status: 400 })
    }

    const result = await runWorkflow(workflow, input || {})
    return NextResponse.json({ result })
  } catch (err) {
    console.error('run-workflow error', err)
    return NextResponse.json({ error: 'Failed to run workflow.' }, { status: 500 })
  }
}
