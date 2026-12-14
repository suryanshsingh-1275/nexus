import { db } from '../../lib/db'

export const getUserById = async (id: string) => {
  return db.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  })
}

export const updateUserProfile = async (id: string, data: { name?: string }) => {
  return db.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, role: true, updatedAt: true },
  })
}
