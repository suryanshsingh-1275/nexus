import { GraphDefinition, GraphEdge, GraphNode } from './graphValidator'
import { nodeRegistry } from './registry'
import { ExecutionContext } from './executionContext'
import {
  createNodeExecution,
  updateNodeExecution,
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
    const sortedNodes = topologicalSort(definition.nodes, definition.edges)

    const nodeOutputs: Record<string, Record<string, unknown>> = {}
    const incomingEdges = new Map<string, GraphEdge[]>()
    for (const edge of definition.edges) {
      const list = incomingEdges.get(edge.target) ?? []
      list.push(edge)
      incomingEdges.set(edge.target, list)
    }

    for (const node of sortedNodes) {
      const nodeType = nodeRegistry.get(node.type)
      if (!nodeType) {
        await updateNodeExecutionPlaceholder(context, node.id, 'failed', undefined, `Unknown node type: ${node.type}`)
        return {
          executionId: context.executionId,
          status: 'failed',
          nodeOutputs,
          error: `Unknown node type: ${node.type}`,
        }
      }

      // Gather inputs from predecessor node outputs
      const inputs: Record<string, unknown> = {}
      const preds = incomingEdges.get(node.id) ?? []
      for (const edge of preds) {
        const predOutput = context.getNodeOutput(edge.source)
        if (predOutput) {
          Object.assign(inputs, predOutput)
        }
      }

      // Include context variables as inputs
      Object.assign(inputs, context.getAllVariables())

      const nodeInput: NodeExecutionInput = {
        nodeId: node.id,
        nodeType: node.type,
        config: {},
        inputs,
        context: context.getAllVariables(),
      }

      const handlerContext: NodeHandlerContext = context.getHandlerContext(node.id)

      // Persist pending node execution
      const nodeExec = await createNodeExecution({
        executionId: context.executionId,
        nodeId: node.id,
        nodeType: node.type,
        status: 'running',
        input: nodeInput,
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
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error'
        await updateNodeExecution(nodeExec.id, {
          status: 'failed',
          completedAt: new Date(),
          error: errorMessage,
        })
        return {
          executionId: context.executionId,
          status: 'failed',
          nodeOutputs,
          error: `Node ${node.id} (${node.type}) failed: ${errorMessage}`,
        }
      }
    }

    return {
      executionId: context.executionId,
      status: 'completed',
      nodeOutputs,
    }
  }
}

async function updateNodeExecutionPlaceholder(
  context: ExecutionContext,
  nodeId: string,
  status: string,
  output: Record<string, unknown> | undefined,
  error?: string
) {
  // Best-effort placeholder; node execution records are created per-node above
  return undefined
}

export const sequentialExecutor = new SequentialExecutor()
