import { NodeType, NodeDefinition, NodeHandler } from '../nodeTypes'
import { nodeRegistry } from '../registry'

const definition: NodeDefinition = {
  type: 'manualTrigger',
  name: 'Manual Trigger',
  description: 'Starts a workflow execution manually',
  category: 'trigger',
  version: 1,
  inputs: [],
  outputs: [
    { name: 'triggeredAt', type: 'string', description: 'Timestamp when triggered' },
    { name: 'payload', type: 'object', description: 'Manual trigger payload' },
  ],
  config: [],
}

const handler: NodeHandler = async (_input, context) => {
  return {
    nodeId: context.nodeId,
    outputs: {
      triggeredAt: new Date().toISOString(),
      payload: context.triggerPayload ?? {},
    },
  }
}

export const manualTriggerNode: NodeType = { definition, handler }

nodeRegistry.register(manualTriggerNode)
