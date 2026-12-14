import { Router } from 'express'
import { validate } from '../../middleware/validate'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import {
  listWorkflowsHandler,
  createWorkflowHandler,
  getWorkflowHandler,
  updateWorkflowHandler,
  deleteWorkflowHandler,
} from './workflows.controller'

export const workflowsRouter = Router()

workflowsRouter.use(protect)

workflowsRouter.get('/', listWorkflowsHandler)
workflowsRouter.post(
  '/',
  validate(
    z.object({
      organizationId: z.string().min(1),
      name: z.string().min(1),
      description: z.string().optional(),
      definition: z.any().optional(),
    })
  ),
  createWorkflowHandler
)
workflowsRouter.get('/:id', getWorkflowHandler)
workflowsRouter.patch(
  '/:id',
  validate(
    z.object({
      name: z.string().min(1).optional(),
      description: z.string().optional(),
      definition: z.any().optional(),
      isActive: z.boolean().optional(),
    })
  ),
  updateWorkflowHandler
)
workflowsRouter.delete('/:id', deleteWorkflowHandler)
