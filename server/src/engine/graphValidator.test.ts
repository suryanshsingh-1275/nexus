import { describe, expect, it } from 'vitest'
import { validateGraph } from './graphValidator'
import { createGraphEdge, createGraphNode } from './graphTypes'

const TYPES = ['manualTrigger', 'setVariable', 'output']

describe('validateGraph', () => {
  it('accepts a valid trigger-to-output graph', () => {
    const result = validateGraph(
      {
        nodes: [
          createGraphNode('trigger', 'manualTrigger'),
          createGraphNode('output', 'output'),
        ],
        edges: [createGraphEdge('edge-1', 'trigger', 'output')],
      },
      TYPES
    )

    expect(result.valid).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('rejects duplicate node IDs', () => {
    const result = validateGraph(
      {
        nodes: [
          createGraphNode('shared', 'manualTrigger'),
          createGraphNode('shared', 'output'),
        ],
        edges: [],
      },
      TYPES
    )

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.message.includes('Duplicate node ID'))).toBe(true)
  })

  it('rejects duplicate edge IDs', () => {
    const result = validateGraph(
      {
        nodes: [
          createGraphNode('trigger', 'manualTrigger'),
          createGraphNode('a', 'output'),
          createGraphNode('b', 'output'),
        ],
        edges: [
          createGraphEdge('edge-1', 'trigger', 'a'),
          createGraphEdge('edge-1', 'a', 'b'),
        ],
      },
      TYPES
    )

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.message.includes('Duplicate edge ID'))).toBe(true)
  })

  it('rejects edges that reference missing nodes', () => {
    const result = validateGraph(
      {
        nodes: [createGraphNode('trigger', 'manualTrigger')],
        edges: [createGraphEdge('edge-1', 'trigger', 'missing')],
      },
      TYPES
    )

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.message.includes("does not exist"))).toBe(true)
  })

  it('rejects cycles', () => {
    const result = validateGraph(
      {
        nodes: [
          createGraphNode('trigger', 'manualTrigger'),
          createGraphNode('a', 'output'),
          createGraphNode('b', 'output'),
        ],
        edges: [
          createGraphEdge('edge-1', 'trigger', 'a'),
          createGraphEdge('edge-2', 'a', 'b'),
          createGraphEdge('edge-3', 'b', 'trigger'),
        ],
      },
      TYPES
    )

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.message.includes('Cycle detected'))).toBe(true)
  })

  it('rejects non-trigger nodes without incoming edges', () => {
    const result = validateGraph(
      {
        nodes: [
          createGraphNode('trigger', 'manualTrigger'),
          createGraphNode('output', 'output'),
        ],
        edges: [createGraphEdge('edge-1', 'trigger', 'output')],
      },
      TYPES
    )

    expect(result.valid).toBe(true)

    const disconnected = validateGraph(
      {
        nodes: [
          createGraphNode('trigger', 'manualTrigger'),
          createGraphNode('output', 'output'),
          createGraphNode('isolated', 'output'),
        ],
        edges: [createGraphEdge('edge-1', 'trigger', 'output')],
      },
      TYPES
    )

    expect(disconnected.valid).toBe(false)
    expect(
      disconnected.errors.some((error) => error.message.includes('has no incoming edges'))
    ).toBe(true)
  })

it('rejects unknown node types', () => {
    const result = validateGraph(
      {
        nodes: [
          createGraphNode('trigger', 'manualTrigger'),
          createGraphNode('ghost', 'notRegistered'),
        ],
        edges: [createGraphEdge('edge-1', 'trigger', 'ghost')],
      },
      ['manualTrigger']
    )

    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.message.includes('Unknown node type'))).toBe(true)
  })
})