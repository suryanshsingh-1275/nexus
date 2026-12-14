import { Router } from 'express'
import { register, login, me } from './auth.controller'
import { validate } from '../../middleware/validate'
import { z } from 'zod'

import { protect } from './auth.middleware'

export const authRouter = Router()

authRouter.post(
  '/register',
  validate(
    z.object({
      email: z.string().email(),
      password: z.string().min(8),
      name: z.string().optional(),
    })
  ),
  register
)

authRouter.post(
  '/login',
  validate(
    z.object({
      email: z.string().email(),
      password: z.string().min(1),
    })
  ),
  login
)

authRouter.get('/me', protect, me)
