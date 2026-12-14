import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
} from '../../services/auth.service'
import { db } from '../../lib/db'
import { protect } from './auth.middleware'

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
})

export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body)

    const decoded = verifyRefreshToken(refreshToken)
    if (!decoded) {
      res.status(401).json({ error: 'Invalid refresh token' })
      return
    }

    const stored = await db.refreshToken.findUnique({
      where: { token: refreshToken },
    })
    if (!stored || stored.expiresAt < new Date()) {
      res.status(401).json({ error: 'Refresh token not found or expired' })
      return
    }

    const payload = { userId: decoded.userId, email: decoded.email }
    const accessToken = signAccessToken(payload)
    const newRefreshToken = signRefreshToken(payload)

    await db.refreshToken.update({
      where: { token: refreshToken },
      data: { token: newRefreshToken },
    })

    res.json({ accessToken, refreshToken: newRefreshToken })
  } catch (err) {
    next(err)
  }
}

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId
    if (userId) {
      await db.refreshToken.deleteMany({ where: { userId } })
    }
    res.json({ message: 'Logged out' })
  } catch (err) {
    next(err)
  }
}
