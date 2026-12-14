import { db } from '../../lib/db'

export const createOrganization = async (data: {
  name: string
  slug: string
  ownerId: string
}) => {
  return db.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: { name: data.name, slug: data.slug },
      select: { id: true, name: true, slug: true, createdAt: true },
    })

    await tx.organizationMember.create({
      data: {
        organizationId: org.id,
        userId: data.ownerId,
        role: 'ADMIN',
      },
    })

    return org
  })
}

export const getOrganizations = async (userId: string) => {
  return db.organization.findMany({
    where: { members: { some: { userId } } },
    select: { id: true, name: true, slug: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })
}

export const getOrganizationById = async (id: string, userId: string) => {
  return db.organization.findFirst({
    where: { id, members: { some: { userId } } },
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
      members: {
        select: {
          id: true,
          role: true,
          user: { select: { id: true, email: true, name: true } },
        },
      },
    },
  })
}

export const updateOrganization = async (
  id: string,
  userId: string,
  data: { name?: string; slug?: string }
) => {
  const org = await getOrganizationById(id, userId)
  if (!org) return null

  return db.organization.update({
    where: { id },
    data,
    select: { id: true, name: true, slug: true, updatedAt: true },
  })
}

export const deleteOrganization = async (id: string, userId: string) => {
  const org = await getOrganizationById(id, userId)
  if (!org) return null

  return db.organization.delete({ where: { id } })
}

export const addOrganizationMember = async (
  organizationId: string,
  data: { userId: string; role: string }
) => {
  return db.organizationMember.create({
    data: {
      organizationId,
      userId: data.userId,
      role: data.role,
    },
    select: { id: true, role: true, user: { select: { id: true, email: true, name: true } } },
  })
}
