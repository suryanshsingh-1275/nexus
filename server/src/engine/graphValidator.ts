import {
  GraphDefinition,
  GraphNode,
  GraphEdge,
} from './graphTypes'

export type { GraphDefinition, GraphNode, GraphEdge }

export interface ValidationError {
  field: string
  message: string
}

export interface GraphValidationResult {
  valid: boolean
  errors: ValidationError[]
}

export function validateGraph(
  definition: GraphDefinition,
  availableNodeTypes: string[] = []
): GraphValidationResult {
  const errors: ValidationError[] = []
  const nodeIds = new Set<string>()
  const edgeIds = new Set<string>()
  const edgeTargets = new Set(definition.edges.map((e) => e.target))
  const edgeSources = new Set(definition.edges.map((e) => e.source))

  // Validate unique node IDs
  for (const node of definition.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push({
        field: `nodes[${node.id}]`,
        message: `Duplicate node ID '${node.id}'`,
      })
      continue
    }
    nodeIds.add(node.id)
  }

  // Validate unique edge IDs
  for (const edge of definition.edges) {
    if (edgeIds.has(edge.id)) {
      errors.push({
        field: `edges[${edge.id}]`,
        message: `Duplicate edge ID '${edge.id}'`,
      })
      continue
    }
    edgeIds.add(edge.id)
  }

  // Validate nodes reference known types
  for (const node of definition.nodes) {
    if (!availableNodeTypes.includes(node.type)) {
      errors.push({
        field: `nodes[${node.id}]`,
        message: `Unknown node type '${node.type}'`,
      })
    }
  }

  // Validate edges reference existing nodes
  for (const edge of definition.edges) {
    if (!nodeIds.has(edge.source)) {
      errors.push({
        field: `edges[${edge.id}]`,
        message: `Source node '${edge.source}' does not exist`,
      })
    }
    if (!nodeIds.has(edge.target)) {
      errors.push({
        field: `edges[${edge.id}]`,
        message: `Target node '${edge.target}' does not exist`,
      })
    }
  }

  // Detect duplicate edges
  const edgeKeys = new Set<string>()
  for (const edge of definition.edges) {
    const key = `${edge.source}->${edge.target}`
    if (edgeKeys.has(key)) {
      errors.push({
        field: `edges[${edge.id}]`,
        message: `Duplicate edge from '${edge.source}' to '${edge.target}'`,
      })
    }
    edgeKeys.add(key)
  }

  // Detect self-loops
  for (const edge of definition.edges) {
    if (edge.source === edge.target) {
      errors.push({
        field: `edges[${edge.id}]`,
        message: `Self-loop detected on node '${edge.source}'`,
      })
    }
  }

  // Cycle detection using DFS
  const adjacency = new Map<string, string[]>()
  for (const node of definition.nodes) {
    adjacency.set(node.id, [])
  }
  for (const edge of definition.edges) {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      adjacency.get(edge.source)!.push(edge.target)
    }
  }

  const WHITE = 0
  const GRAY = 1
  const BLACK = 2
  const color = new Map<string, number>()
  for (const node of definition.nodes) {
    color.set(node.id, WHITE)
  }

  function dfs(nodeId: string): boolean {
    color.set(nodeId, GRAY)
    const neighbors = adjacency.get(nodeId) ?? []
    for (const neighbor of neighbors) {
      const c = color.get(neighbor)
      if (c === GRAY) {
        errors.push({
          field: 'graph',
          message: `Cycle detected involving node '${neighbor}'`,
        })
        return false
      }
      if (c === WHITE) {
        dfs(neighbor)
      }
    }
    color.set(nodeId, BLACK)
    return true
  }

  for (const node of definition.nodes) {
    if (color.get(node.id) === WHITE) {
      dfs(node.id)
    }
  }

  // Check that at least one trigger node exists
  const hasTrigger = definition.nodes.some((n) => n.type === 'manualTrigger')
  if (definition.nodes.length > 0 && !hasTrigger) {
    errors.push({
      field: 'nodes',
      message: 'Workflow must contain at least one trigger node',
    })
  }

  // Check all non-source nodes have at least one incoming edge
  const sourceNodes = new Set(definition.nodes.filter((n) => n.type === 'manualTrigger').map((n) => n.id))
  for (const node of definition.nodes) {
    if (sourceNodes.has(node.id)) continue
    if (!edgeTargets.has(node.id)) {
      errors.push({
        field: `nodes[${node.id}]`,
        message: `Node '${node.id}' has no incoming edges`,
      })
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
