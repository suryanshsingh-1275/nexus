import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../services/auth.service'

declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; email: string }
    }
  }
}

export const protect = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Not authorized, no token' })
    return
  }

  const token = authHeader.split(' ')[1]
  const decoded = verifyAccessToken(token)

  if (!decoded) {
    res.status(401).json({ error: 'Not authorized, token failed' })
    return
  }

  req.user = decoded
  next()
}
