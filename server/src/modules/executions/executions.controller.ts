import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import {
  createExecution,
  updateExecutionStatus,
  getExecutionById,
  listExecutions,
  createNodeExecution,
  listNodeExecutions,
} from '../../engine/executionRepository'
import { sequentialExecutor } from '../../engine/sequentialExecutor'
import { ExecutionContext } from '../../engine/executionContext'
import { validateGraph } from '../../engine/graphValidator'
import { db } from '../../lib/db'

// Ensure core nodes are registered
import '../../engine/nodes'

const runSchema = z.object({
  workflowId: z.string().min(1),
  triggerPayload: z.any().optional(),
})

export const runWorkflow = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const { workflowId, triggerPayload } = runSchema.parse(req.body)

    const workflow = await db.workflow.findUnique({
      where: { id: workflowId },
      select: {
        id: true,
        name: true,
        definition: true,
        organizationId: true,
      },
    })

    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' })
      return
    }

    const execution = await createExecution({
      workflowId,
      createdById: userId,
      triggeredBy: triggerPayload ? 'manual' : undefined,
      status: 'running',
    })

    await updateExecutionStatus(execution.id, { status: 'running', startedAt: new Date() })

    // Build graph definition from workflow definition
    const definition = workflow.definition as any
    const nodes: { id: string; type: string }[] = (definition.nodes ?? []).map((n: any) => ({
      id: n.id,
      type: n.type,
    }))
    const edges: { id: string; source: string; target: string }[] = (definition.edges ?? []).map((e: any) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    }))

    const availableTypes = nodeRegistry.list().map((n) => n.definition.type)
    const validation = validateGraph({ nodes, edges }, availableTypes)
    if (!validation.valid) {
      await updateExecutionStatus(execution.id, {
        status: 'failed',
        completedAt: new Date(),
        error: 'Graph validation failed',
      })
      res.status(400).json({ error: 'Graph validation failed', issues: validation.errors })
      return
    }

    const context = new ExecutionContext({
      executionId: execution.id,
      workflowId,
      triggerPayload,
    })

    try {
      const result = await sequentialExecutor.execute({
        definition: { nodes, edges },
        context,
      })

      await updateExecutionStatus(execution.id, {
        status: result.status,
        completedAt: new Date(),
        output: result.nodeOutputs,
        error: result.error,
      })

      res.json({
        executionId: execution.id,
        status: result.status,
        nodeOutputs: result.nodeOutputs,
        error: result.error,
      })
    } catch (err) {
      await updateExecutionStatus(execution.id, {
        status: 'failed',
        completedAt: new Date(),
        error: err instanceof Error ? err.message : 'Execution failed',
      })
      res.status(500).json({ error: 'Execution failed' })
    }
  } catch (err) {
    next(err)
  }
}

export const getExecution = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const execution = await getExecutionById(id)
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' })
      return
    }

    const nodeExecutions = await listNodeExecutions(id)

    res.json({
      execution,
      nodeExecutions,
    })
  } catch (err) {
    next(err)
  }
}

export const listExecutionHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { workflowId } = req.query
    if (!workflowId || typeof workflowId !== 'string') {
      res.status(400).json({ error: 'workflowId is required' })
      return
    }

    const executions = await listExecutions(workflowId)
    res.json({ executions })
  } catch (err) {
    next(err)
  }
}
