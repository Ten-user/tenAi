// types/index.ts

export type WorkflowStepInputMapping = {
  // value can be a static literal, or "{{steps.<stepId>.<outputKey>}}" / "{{input.<field>}}"
  [paramName: string]: string | number | boolean
}

export type WorkflowStep = {
  id: string
  apiId: string
  label: string
  inputs: WorkflowStepInputMapping
}

export type WorkflowInputField = {
  name: string
  label: string
  type: 'string' | 'number' | 'boolean'
  required?: boolean
  placeholder?: string
}

export type WorkflowOutputField = {
  label: string
  // "{{steps.<stepId>.<outputKey>}}" or "{{ai.<key>}}"
  source: string
}

export type AiSummaryConfig = {
  enabled: boolean
  prompt: string // template with {{steps.*}} placeholders
}

export type Workflow = {
  id: string
  name: string
  description: string
  icon?: string
  inputs: WorkflowInputField[]
  steps: WorkflowStep[]
  aiSummary?: AiSummaryConfig
  outputs: WorkflowOutputField[]
  isPublic: boolean
  isPaid: boolean
  pricePerRunCents?: number
  createdAt?: string
  updatedAt?: string
  ownerId?: string
  runCount?: number
}

export type WorkflowRunResult = {
  workflowId: string
  startedAt: string
  finishedAt: string
  stepResults: Record<string, unknown>
  aiSummary?: string
  outputs: Record<string, unknown>
  errors?: Record<string, string>
}

export type MarketplaceListing = {
  workflow: Workflow
  authorName: string
  rating?: number
  totalRuns: number
}
