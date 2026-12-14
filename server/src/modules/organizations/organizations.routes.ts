import { Router } from 'express'
import { validate } from '../../middleware/validate'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import {
  listOrganizations,
  createOrg,
  getOrganization,
  updateOrg,
  deleteOrg,
} from './organizations.controller'

export const organizationsRouter = Router()

organizationsRouter.use(protect)

organizationsRouter.get('/', listOrganizations)
organizationsRouter.post(
  '/',
  validate(
    z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
    })
  ),
  createOrg
)
organizationsRouter.get('/:id', getOrganization)
organizationsRouter.patch(
  '/:id',
  validate(
    z.object({
      name: z.string().min(1).optional(),
      slug: z.string().min(1).optional(),
    })
  ),
  updateOrg
)
organizationsRouter.delete('/:id', deleteOrg)
