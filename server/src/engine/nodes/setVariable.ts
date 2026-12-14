import { NodeType, NodeDefinition, NodeHandler } from '../nodeTypes'
import { nodeRegistry } from '../registry'

const definition: NodeDefinition = {
  type: 'setVariable',
  name: 'Set Variable',
  description: 'Sets a variable in the workflow execution context',
  category: 'utility',
  version: 1,
  inputs: [
    { name: 'value', type: 'string', required: true, description: 'Value to store' },
  ],
  outputs: [
    { name: 'variable', type: 'object', description: 'The stored variable' },
  ],
  config: [
    { key: 'variableName', type: 'string', required: true, description: 'Name of the variable' },
  ],
}

const handler: NodeHandler = async (input, context) => {
  const variableName = input.config.variableName as string
  const value = input.inputs.value

  context.variables[variableName] = value

  return {
    nodeId: context.nodeId,
    outputs: {
      variable: { [variableName]: value },
    },
  }
}

export const setVariableNode: NodeType = { definition, handler }

nodeRegistry.register(setVariableNode)
