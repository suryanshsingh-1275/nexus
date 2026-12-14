import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import {
  createWorkflow,
  listWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
  createWorkflowVersion,
  listWorkflowVersions,
} from './workflows.repository'

const createSchema = z.object({
  organizationId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  definition: z.any().optional(),
})

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  definition: z.any().optional(),
  isActive: z.boolean().optional(),
})

export const listWorkflowsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizationId = req.query.organizationId as string
    if (!organizationId) {
      res.status(400).json({ error: 'organizationId is required' })
      return
    }

    const workflows = await listWorkflows(organizationId)
    res.json({ workflows })
  } catch (err) {
    next(err)
  }
}

export const createWorkflowHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createSchema.parse(req.body)
    const workflow = await createWorkflow(data)
    res.status(201).json({ workflow })
  } catch (err) {
    next(err)
  }
}

export const getWorkflowHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const organizationId = req.query.organizationId as string
    if (!organizationId) {
      res.status(400).json({ error: 'organizationId is required' })
      return
    }

    const workflow = await getWorkflowById(id, organizationId)
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' })
      return
    }

    res.json({ workflow })
  } catch (err) {
    next(err)
  }
}

export const updateWorkflowHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const organizationId = req.query.organizationId as string
    if (!organizationId) {
      res.status(400).json({ error: 'organizationId is required' })
      return
    }

    const data = updateSchema.parse(req.body)
    const workflow = await updateWorkflow(id, organizationId, data)
    res.json({ workflow })
  } catch (err) {
    next(err)
  }
}

export const deleteWorkflowHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const organizationId = req.query.organizationId as string
    if (!organizationId) {
      res.status(400).json({ error: 'organizationId is required' })
      return
    }

    await deleteWorkflow(id, organizationId)
    res.json({ message: 'Workflow deleted' })
  } catch (err) {
    next(err)
  }
}

export const publishWorkflowVersionHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const organizationId = req.query.organizationId as string
    if (!organizationId) {
      res.status(400).json({ error: 'organizationId is required' })
      return
    }

    const { definition } = z.object({ definition: z.any() }).parse(req.body)

    const workflow = await getWorkflowById(id, organizationId)
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' })
      return
    }

    const version = await createWorkflowVersion(id, organizationId, definition)
    if (!version) {
      res.status(404).json({ error: 'Workflow not found' })
      return
    }

    res.status(201).json({ version })
  } catch (err) {
    next(err)
  }
}

export const listWorkflowVersionsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params
    const versions = await listWorkflowVersions(id)
    res.json({ versions })
  } catch (err) {
    next(err)
  }
}
