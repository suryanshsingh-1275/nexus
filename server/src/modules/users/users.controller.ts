import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import { getUserById, updateUserProfile } from './users.repository'

const updateSchema = z.object({
  name: z.string().min(1).optional(),
})

export const getProfile = async (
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

    const user = await getUserById(userId)
    if (!user) {
      res.status(404).json({ error: 'User not found' })
      return
    }

    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export const updateProfile = async (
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

    const data = updateSchema.parse(req.body)
    const user = await updateUserProfile(userId, data)

    res.json({ user })
  } catch (err) {
    next(err)
  }
}
