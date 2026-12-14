import { Request, Response, NextFunction } from 'express'
import { db } from '../../lib/db'

export type UserRole = 'ADMIN' | 'MEMBER'

const roleHierarchy: Record<UserRole, number> = {
  ADMIN: 2,
  MEMBER: 1,
}

export const hasRole = (userRole: UserRole, required: UserRole): boolean => {
  return roleHierarchy[userRole] >= roleHierarchy[required]
}

export const requireRole = (required: UserRole) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const membership = (req as any).membership
    if (!membership) {
      res.status(403).json({ error: 'No organization membership' })
      return
    }

    if (!hasRole(membership.role as UserRole, required)) {
      res.status(403).json({ error: 'Insufficient permissions' })
      return
    }

    next()
  }
}

export const requireOrgAccess = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const membership = (req as any).membership
  if (!membership) {
    res.status(403).json({ error: 'Organization access required' })
    return
  }
  next()
}

export const checkOrgAccess = async (
  organizationId: string,
  userId: string
): Promise<{ role: UserRole } | null> => {
  const membership = await db.organizationMember.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  })

  if (!membership) return null
  return { role: membership.role as UserRole }
}
