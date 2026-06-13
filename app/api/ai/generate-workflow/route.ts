// app/api/ai/generate-workflow/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { generateWorkflowFromPrompt } from '@/lib/ai/planner'

export async function POST(req: NextRequest) {
  try {
    const { idea } = await req.json()

    if (!idea || typeof idea !== 'string' || idea.trim().length < 4) {
      return NextResponse.json(
        { error: 'Please describe your idea in a bit more detail.' },
        { status: 400 }
      )
    }

    const workflow = await generateWorkflowFromPrompt(idea.trim())
    return NextResponse.json({ workflow })
  } catch (err) {
    console.error('generate-workflow error', err)
    return NextResponse.json(
      { error: 'Failed to generate a workflow. Please try again.' },
      { status: 500 }
    )
  }
}
