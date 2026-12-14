import { Router } from 'express'
import { validate } from '../../middleware/validate'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import { getProfile, updateProfile } from './users.controller'

export const usersRouter = Router()

usersRouter.use(protect)

usersRouter.get('/me', getProfile)
usersRouter.patch(
  '/me',
  validate(
    z.object({
      name: z.string().min(1).optional(),
    })
  ),
  updateProfile
)
