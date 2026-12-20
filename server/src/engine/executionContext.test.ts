import { describe, expect, it } from 'vitest'
import { ExecutionContext } from './executionContext'

describe('ExecutionContext', () => {
  it('stores variables and node outputs', () => {
    const context = new ExecutionContext({
      executionId: 'execution-1',
      workflowId: 'workflow-1',
      variables: { initial: 'value' },
    })

    context.setVariable('added', 42)
    context.setNodeOutput('node-1', { result: 'ok' })

    expect(context.getVariable('initial')).toBe('value')
    expect(context.getVariable('added')).toBe(42)
    expect(context.getAllVariables()).toEqual({ initial: 'value', added: 42 })
    expect(context.getNodeOutput('node-1')).toEqual({ result: 'ok' })
    expect(context.getAllNodeOutputs()).toEqual({ 'node-1': { result: 'ok' } })
  })

  it('passes live variables and the current node to handlers', () => {
    const context = new ExecutionContext({
      executionId: 'execution-1',
      workflowId: 'workflow-1',
    })

    context.setVariable('count', 1)

    const handlerContext = context.getHandlerContext('node-1')

    expect(handlerContext.executionId).toBe('execution-1')
    expect(handlerContext.workflowId).toBe('workflow-1')
    expect(handlerContext.nodeId).toBe('node-1')
    expect(handlerContext.variables).toBe(context.getLiveVariables())

    handlerContext.variables.count = 2
    expect(context.getVariable('count')).toBe(2)
  })

  it('tracks execution state and current node', () => {
    const context = new ExecutionContext({
      executionId: 'execution-1',
      workflowId: 'workflow-1',
    })

    expect(context.getStatus()).toBe('running')

    context.setCurrentNode('node-1')
    expect(context.getCurrentNode()).toBe('node-1')

    context.setStatus('failed')
    expect(context.getStatus()).toBe('failed')
  })

  it('exposes the trigger payload to handlers', () => {
    const context = new ExecutionContext({
      executionId: 'execution-1',
      workflowId: 'workflow-1',
      triggerPayload: { event: 'started' },
    })

    expect(context.getHandlerContext('node-1').triggerPayload).toEqual({ event: 'started' })
  })
})