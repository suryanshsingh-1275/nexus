import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { protect } from '../auth/auth.middleware'
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization,
  addOrganizationMember,
} from './organizations.repository'

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
})

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
})

export const listOrganizations = async (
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

    const orgs = await getOrganizations(userId)
    res.json({ organizations: orgs })
  } catch (err) {
    next(err)
  }
}

export const createOrg = async (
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

    const { name, slug } = createSchema.parse(req.body)
    const org = await createOrganization({ name, slug, ownerId: userId })

    res.status(201).json({ organization: org })
  } catch (err) {
    next(err)
  }
}

export const getOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId
    const { id } = req.params

    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const org = await getOrganizationById(id, userId)
    if (!org) {
      res.status(404).json({ error: 'Organization not found' })
      return
    }

    res.json({ organization: org })
  } catch (err) {
    next(err)
  }
}

export const updateOrg = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId
    const { id } = req.params

    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const data = updateSchema.parse(req.body)
    const org = await updateOrganization(id, userId, data)
    if (!org) {
      res.status(404).json({ error: 'Organization not found' })
      return
    }

    res.json({ organization: org })
  } catch (err) {
    next(err)
  }
}

export const deleteOrg = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId
    const { id } = req.params

    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const org = await deleteOrganization(id, userId)
    if (!org) {
      res.status(404).json({ error: 'Organization not found' })
      return
    }

    res.json({ message: 'Organization deleted' })
  } catch (err) {
    next(err)
  }
}

export const addMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId
    const { id } = req.params

    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    const { userId: memberUserId, role } = z
      .object({
        userId: z.string().min(1),
        role: z.enum(['ADMIN', 'MEMBER']).default('MEMBER'),
      })
      .parse(req.body)

    const member = await addOrganizationMember(id, {
      userId: memberUserId,
      role,
    })

    res.status(201).json({ member })
  } catch (err) {
    next(err)
  }
}
