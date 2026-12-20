import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import { checkOrgAccess } from '../../middleware/authz/rbac'
import {
  createExecution,
  updateExecutionStatus,
  getExecutionById,
  listExecutions,
  listNodeExecutions,
  getNodeExecution as getNodeExecutionRecord,
} from '../../engine/executionRepository'
import { sequentialExecutor } from '../../engine/sequentialExecutor'
import { ExecutionContext } from '../../engine/executionContext'
import { validateGraph } from '../../engine/graphValidator'
import { GraphDefinition } from '../../engine/graphTypes'
import { db } from '../../lib/db'

// Ensure core nodes are registered
import '../../engine/nodes'

const runSchema = z.object({
  workflowId: z.string().min(1),
  triggerPayload: z.any().optional(),
})

const assertWorkflowOrgAccess = async (
  workflowId: string,
  userId: string
): Promise<string | null> => {
  const workflow = await db.workflow.findUnique({
    where: { id: workflowId },
    select: { organizationId: true },
  })

  if (!workflow) return null

  const membership = await checkOrgAccess(workflow.organizationId, userId)
  return membership ? workflow.organizationId : null
}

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

    const organizationId = await assertWorkflowOrgAccess(workflowId, userId)
    if (!organizationId) {
      const workflow = await db.workflow.findUnique({
        where: { id: workflowId },
        select: { id: true },
      })
      res.status(workflow ? 403 : 404).json({
        error: workflow ? 'Organization access required' : 'Workflow not found',
      })
      return
    }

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

    const definition = workflow.definition as GraphDefinition
    const availableTypes = nodeRegistry.list().map((n) => n.definition.type)
    const validation = validateGraph(definition, availableTypes)

    if (!validation.valid) {
      res.status(400).json({ error: 'Graph validation failed', issues: validation.errors })
      return
    }

    const execution = await createExecution({
      workflowId,
      createdById: userId,
      triggeredBy: 'manual',
      status: 'running',
    })

    const context = new ExecutionContext({
      executionId: execution.id,
      workflowId,
      triggerPayload,
    })

    try {
      const result = await sequentialExecutor.execute({
        definition,
        context,
      })

      res.json({
        executionId: execution.id,
        status: result.status,
        nodeOutputs: result.nodeOutputs,
        skippedNodes: result.skippedNodes,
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
    const userId = req.user?.userId
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const { id } = req.params
    const execution = await getExecutionById(id)
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' })
      return
    }

    const organizationId = await assertWorkflowOrgAccess(execution.workflowId, userId)
    if (!organizationId) {
      res.status(403).json({ error: 'Organization access required' })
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

export const getNodeExecutionDetail = async (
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

    const { id, nodeId } = req.params
    const execution = await getExecutionById(id)
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' })
      return
    }

    const organizationId = await assertWorkflowOrgAccess(execution.workflowId, userId)
    if (!organizationId) {
      res.status(403).json({ error: 'Organization access required' })
      return
    }

    const nodeExecution = await getNodeExecutionRecord(id, nodeId)
    if (!nodeExecution) {
      res.status(404).json({ error: 'Node execution not found' })
      return
    }

    res.json({ nodeExecution })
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
    const userId = req.user?.userId
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const { workflowId } = req.query
    if (!workflowId || typeof workflowId !== 'string') {
      res.status(400).json({ error: 'workflowId is required' })
      return
    }

    const organizationId = await assertWorkflowOrgAccess(workflowId, userId)
    if (!organizationId) {
      const workflow = await db.workflow.findUnique({
        where: { id: workflowId },
        select: { id: true },
      })
      res.status(workflow ? 403 : 404).json({
        error: workflow ? 'Organization access required' : 'Workflow not found',
      })
      return
    }

    const executions = await listExecutions(workflowId)
    res.json({ executions })
  } catch (err) {
    next(err)
  }
}