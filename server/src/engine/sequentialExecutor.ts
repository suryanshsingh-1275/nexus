import { GraphDefinition, GraphEdge, GraphNode, getNodeConfig } from './graphTypes'
import { nodeRegistry } from './registry'
import { ExecutionContext } from './executionContext'
import {
  createNodeExecution,
  updateNodeExecution,
  updateExecutionStatus,
} from './executionRepository'
import { NodeHandlerContext, NodeExecutionInput } from './nodeTypes'

export interface SequentialExecutorOptions {
  definition: GraphDefinition
  context: ExecutionContext
}

export interface SequentialExecutorResult {
  executionId: string
  status: 'completed' | 'failed'
  nodeOutputs: Record<string, Record<string, unknown>>
  skippedNodes: string[]
  error?: string
}

function topologicalSort(
  nodes: GraphNode[],
  edges: GraphEdge[]
): GraphNode[] {
  const nodeIds = new Set(nodes.map((n) => n.id))
  const adjacency = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  for (const node of nodes) {
    adjacency.set(node.id, [])
    inDegree.set(node.id, 0)
  }

  for (const edge of edges) {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      adjacency.get(edge.source)!.push(edge.target)
      inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1)
    }
  }

  const queue: string[] = []
  for (const [id, degree] of inDegree.entries()) {
    if (degree === 0) queue.push(id)
  }

  const result: GraphNode[] = []
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  while (queue.length > 0) {
    const id = queue.shift()!
    result.push(nodeMap.get(id)!)
    for (const neighbor of adjacency.get(id) ?? []) {
      const newDegree = (inDegree.get(neighbor) ?? 0) - 1
      inDegree.set(neighbor, newDegree)
      if (newDegree === 0) queue.push(neighbor)
    }
  }

  return result
}

export class SequentialExecutor {
  async execute(options: SequentialExecutorOptions): Promise<SequentialExecutorResult> {
    const { definition, context } = options

    await updateExecutionStatus(context.executionId, {
      status: 'running',
      startedAt: new Date(),
    })
    context.setStatus('running')

    const sortedNodes = topologicalSort(definition.nodes, definition.edges)
    const nodeOutputs: Record<string, Record<string, unknown>> = {}
    const skippedNodes: string[] = []

    const incomingEdges = new Map<string, GraphEdge[]>()
    const outgoingEdges = new Map<string, GraphEdge[]>()
    const activeEdges = new Map<string, boolean>()

    for (const edge of definition.edges) {
      const incoming = incomingEdges.get(edge.target) ?? []
      incoming.push(edge)
      incomingEdges.set(edge.target, incoming)

      const outgoing = outgoingEdges.get(edge.source) ?? []
      outgoing.push(edge)
      outgoingEdges.set(edge.source, outgoing)

      activeEdges.set(edge.id, true)
    }

    const failExecution = async (message: string) => {
      await updateExecutionStatus(context.executionId, {
        status: 'failed',
        completedAt: new Date(),
        output: context.getAllNodeOutputs(),
        error: message,
      })
      context.setStatus('failed')
      return {
        executionId: context.executionId,
        status: 'failed' as const,
        nodeOutputs,
        skippedNodes,
        error: message,
      }
    }

    for (const node of sortedNodes) {
      context.setCurrentNode(node.id)

      const incoming = (incomingEdges.get(node.id) ?? []).filter(
        (edge) => activeEdges.get(edge.id) ?? true
      )

      if (incoming.length === 0 && node.type !== 'manualTrigger') {
        skippedNodes.push(node.id)
        await createNodeExecution({
          executionId: context.executionId,
          nodeId: node.id,
          nodeType: node.type,
          status: 'skipped',
          input: {},
          startedAt: new Date(),
        })
        continue
      }

      const nodeType = nodeRegistry.get(node.type)
      if (!nodeType) {
        const message = `Unknown node type: ${node.type}`
        const nodeExec = await createNodeExecution({
          executionId: context.executionId,
          nodeId: node.id,
          nodeType: node.type,
          status: 'failed',
          input: { config: getNodeConfig(node) },
          startedAt: new Date(),
        })
        await updateNodeExecution(nodeExec.id, {
          status: 'failed',
          completedAt: new Date(),
          error: message,
        })
        return failExecution(message)
      }

      const inputs: Record<string, unknown> = { ...context.getAllVariables() }
      for (const edge of incoming) {
        const predOutput = context.getNodeOutput(edge.source)
        if (predOutput) {
          Object.assign(inputs, predOutput)
        }
      }

      const config = getNodeConfig(node)
      const nodeInput: NodeExecutionInput = {
        nodeId: node.id,
        nodeType: node.type,
        config,
        inputs,
        context: context.getAllVariables(),
      }

      const handlerContext: NodeHandlerContext = context.getHandlerContext(node.id)
      const startedAt = new Date()

      const nodeExec = await createNodeExecution({
        executionId: context.executionId,
        nodeId: node.id,
        nodeType: node.type,
        status: 'running',
        input: nodeInput,
        startedAt,
      })

      try {
        const output = await nodeType.handler(nodeInput, handlerContext)
        context.setNodeOutput(node.id, output.outputs)
        nodeOutputs[node.id] = output.outputs

        await updateNodeExecution(nodeExec.id, {
          status: 'completed',
          completedAt: new Date(),
          output: output.outputs,
        })

        if (node.type === 'conditional' && typeof output.outputs.branch === 'string') {
          for (const edge of outgoingEdges.get(node.id) ?? []) {
            if (edge.sourceHandle && edge.sourceHandle !== output.outputs.branch) {
              activeEdges.set(edge.id, false)
            }
          }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error'
        await updateNodeExecution(nodeExec.id, {
          status: 'failed',
          completedAt: new Date(),
          error: errorMessage,
        })
        return failExecution(
          `Node ${node.id} (${node.type}) failed: ${errorMessage}`
        )
      }
    }

    await updateExecutionStatus(context.executionId, {
      status: 'completed',
      completedAt: new Date(),
      output: nodeOutputs,
    })
    context.setStatus('completed')

    return {
      executionId: context.executionId,
      status: 'completed',
      nodeOutputs,
      skippedNodes,
    }
  }
}

export const sequentialExecutor = new SequentialExecutor()