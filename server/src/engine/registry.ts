import { NodeType, NodeDefinition } from '../engine/nodeTypes'

export class NodeRegistry {
  private nodes: Map<string, NodeType> = new Map()

  register(nodeType: NodeType): void {
    this.nodes.set(nodeType.definition.type, nodeType)
  }

  get(type: string): NodeType | undefined {
    return this.nodes.get(type)
  }

  has(type: string): boolean {
    return this.nodes.has(type)
  }

  list(): NodeType[] {
    return Array.from(this.nodes.values())
  }

  listDefinitions(): NodeDefinition[] {
    return this.list().map((node) => node.definition)
  }

  clear(): void {
    this.nodes.clear()
  }
}

export const nodeRegistry = new NodeRegistry()
