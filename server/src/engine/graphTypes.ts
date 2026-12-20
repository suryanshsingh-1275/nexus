export interface GraphNodePosition {
  x: number
  y: number
}

export interface GraphNodeData {
  label?: string
  config?: Record<string, unknown>
  [key: string]: unknown
}

export interface GraphNode {
  id: string
  type: string
  data?: GraphNodeData
  position?: GraphNodePosition
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string
  targetHandle?: string
}

export interface GraphDefinition {
  nodes: GraphNode[]
  edges: GraphEdge[]
  metadata?: Record<string, unknown>
}

export function createGraphNode(
  id: string,
  type: string,
  config: Record<string, unknown> = {},
  label?: string
): GraphNode {
  return {
    id,
    type,
    data: {
      ...(label ? { label } : {}),
      config,
    },
  }
}

export function createGraphEdge(
  id: string,
  source: string,
  target: string,
  sourceHandle?: string,
  targetHandle?: string
): GraphEdge {
  return {
    id,
    source,
    target,
    ...(sourceHandle ? { sourceHandle } : {}),
    ...(targetHandle ? { targetHandle } : {}),
  }
}

export function getNodeConfig(node: GraphNode): Record<string, unknown> {
  return node.data?.config ?? {}
}