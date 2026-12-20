import { NodeExecutionOutput } from './nodeTypes'

export type ExecutionState = 'running' | 'completed' | 'failed'

export interface ExecutionContextOptions {
  executionId: string
  workflowId: string
  variables?: Record<string, unknown>
  triggerPayload?: unknown
}

export class ExecutionContext {
  readonly executionId: string
  readonly workflowId: string
  private variables: Record<string, unknown>
  private nodeOutputs: Map<string, Record<string, unknown>>
  private state: ExecutionState = 'running'
  private currentNodeId: string | null = null
  readonly triggerPayload?: unknown

  constructor(options: ExecutionContextOptions) {
    this.executionId = options.executionId
    this.workflowId = options.workflowId
    this.variables = options.variables ?? {}
    this.nodeOutputs = new Map()
    this.triggerPayload = options.triggerPayload
  }

  getVariable(key: string): unknown {
    return this.variables[key]
  }

  setVariable(key: string, value: unknown): void {
    this.variables[key] = value
  }

  getAllVariables(): Record<string, unknown> {
    return { ...this.variables }
  }

  getLiveVariables(): Record<string, unknown> {
    return this.variables
  }

  setStatus(status: ExecutionState): void {
    this.state = status
  }

  getStatus(): ExecutionState {
    return this.state
  }

  setCurrentNode(nodeId: string | null): void {
    this.currentNodeId = nodeId
  }

  getCurrentNode(): string | null {
    return this.currentNodeId
  }

  setNodeOutput(nodeId: string, outputs: Record<string, unknown>): void {
    this.nodeOutputs.set(nodeId, outputs)
  }

  getNodeOutput(nodeId: string): Record<string, unknown> | undefined {
    return this.nodeOutputs.get(nodeId)
  }

  getAllNodeOutputs(): Record<string, Record<string, unknown>> {
    const result: Record<string, Record<string, unknown>> = {}
    for (const [nodeId, outputs] of this.nodeOutputs.entries()) {
      result[nodeId] = outputs
    }
    return result
  }

  getHandlerContext(nodeId: string): {
    executionId: string
    workflowId: string
    nodeId: string
    variables: Record<string, unknown>
    triggerPayload?: unknown
  } {
    return {
      executionId: this.executionId,
      workflowId: this.workflowId,
      nodeId,
      variables: this.getLiveVariables(),
      triggerPayload: this.triggerPayload,
    }
  }

  toExecutionOutput(nodeId: string): NodeExecutionOutput | undefined {
    const outputs = this.getNodeOutput(nodeId)
    if (!outputs) return undefined
    return { nodeId, outputs }
  }
}
