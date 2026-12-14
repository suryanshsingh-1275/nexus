import { NodeType, NodeDefinition, NodeHandler } from '../nodeTypes'
import { nodeRegistry } from '../registry'

const definition: NodeDefinition = {
  type: 'output',
  name: 'Output',
  description: 'Produces a final output from the workflow',
  category: 'action',
  version: 1,
  inputs: [
    { name: 'data', type: 'object', required: true, description: 'Data to output' },
  ],
  outputs: [
    { name: 'result', type: 'object', description: 'The output result' },
  ],
  config: [],
}

const handler: NodeHandler = async (input) => {
  const data = input.inputs.data

  return {
    nodeId: input.nodeId,
    outputs: {
      result: data,
    },
  }
}

export const outputNode: NodeType = { definition, handler }

nodeRegistry.register(outputNode)
