import { Router } from 'express'
import { validate } from '../../middleware/validate'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import {
  runWorkflow,
  getExecution,
  getNodeExecutionDetail,
  listExecutionHistory,
} from './executions.controller'

export const executionsRouter = Router()

executionsRouter.use(protect)

executionsRouter.post(
  '/run',
  validate(
    z.object({
      workflowId: z.string().min(1),
      triggerPayload: z.any().optional(),
    })
  ),
  runWorkflow
)

executionsRouter.get('/:id', getExecution)
executionsRouter.get('/:id/nodes/:nodeId', getNodeExecutionDetail)
executionsRouter.get('/', listExecutionHistory)
