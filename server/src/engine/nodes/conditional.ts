import { NodeType, NodeDefinition, NodeHandler } from '../nodeTypes'
import { nodeRegistry } from '../registry'

const definition: NodeDefinition = {
  type: 'conditional',
  name: 'Conditional (IF/ELSE)',
  description: 'Evaluates a condition and routes to IF or ELSE branch',
  category: 'logic',
  version: 1,
  inputs: [
    { name: 'value', type: 'string', required: true, description: 'Value to evaluate' },
  ],
  outputs: [
    { name: 'result', type: 'boolean', description: 'Condition evaluation result' },
    { name: 'branch', type: 'string', description: "'if' or 'else' branch" },
  ],
  config: [
    { key: 'variableName', type: 'string', required: true, description: 'Context variable to check' },
    { key: 'operator', type: 'select', required: true, description: 'Comparison operator', options: [
      { label: 'Equals', value: 'eq' },
      { label: 'Not Equals', value: 'neq' },
      { label: 'Greater Than', value: 'gt' },
      { label: 'Less Than', value: 'lt' },
      { label: 'Contains', value: 'contains' },
    ] },
    { key: 'compareValue', type: 'string', required: true, description: 'Value to compare against' },
  ],
}

function evaluate(left: unknown, operator: string, right: unknown): boolean {
  switch (operator) {
    case 'eq':
      return left === right
    case 'neq':
      return left !== right
    case 'gt':
      return Number(left) > Number(right)
    case 'lt':
      return Number(left) < Number(right)
    case 'contains':
      return String(left).includes(String(right))
    default:
      return false
  }
}

const handler: NodeHandler = async (input, context) => {
  const variableName = input.config.variableName as string
  const operator = input.config.operator as string
  const compareValue = input.config.compareValue as string

  const variableValue = context.getVariable(variableValue !== undefined ? variableName : input.inputs.value)

  const result = evaluate(variableValue, operator, compareValue)

  context.setVariable('__conditional_result', result)
  context.setVariable('__conditional_branch', result ? 'if' : 'else')

  return {
    nodeId: input.nodeId,
    outputs: {
      result,
      branch: result ? 'if' : 'else',
    },
  }
}

export const conditionalNode: NodeType = { definition, handler }

nodeRegistry.register(conditionalNode)
