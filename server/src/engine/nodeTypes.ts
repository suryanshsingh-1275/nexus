export type NodeCategory =
  | 'trigger'
  | 'logic'
  | 'action'
  | 'ai'
  | 'utility'

export interface NodeInputSchema {
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  required: boolean
  default?: unknown
  description?: string
}

export interface NodeOutputSchema {
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  description?: string
}

export interface NodeConfigSchema {
  key: string
  type: 'string' | 'number' | 'boolean' | 'select' | 'object'
  required: boolean
  default?: unknown
  options?: { label: string; value: string }[]
  description?: string
}

export interface NodeDefinition {
  type: string
  name: string
  description: string
  category: NodeCategory
  version: number
  inputs: NodeInputSchema[]
  outputs: NodeOutputSchema[]
  config: NodeConfigSchema[]
}

export interface NodeData {
  [key: string]: unknown
}

export interface NodeExecutionInput {
  nodeId: string
  nodeType: string
  config: NodeData
  inputs: Record<string, unknown>
  context: Record<string, unknown>
}

export interface NodeExecutionOutput {
  nodeId: string
  outputs: Record<string, unknown>
}

export interface NodeHandlerContext {
  executionId: string
  workflowId: string
  nodeId: string
  variables: Record<string, unknown>
  triggerPayload?: unknown
}

export type NodeHandler = (
  input: NodeExecutionInput,
  context: NodeHandlerContext
) => Promise<NodeExecutionOutput>

export interface NodeType {
  definition: NodeDefinition
  handler: NodeHandler
}

export const NODE_CATEGORIES: NodeCategory[] = [
  'trigger',
  'logic',
  'action',
  'ai',
  'utility',
]
