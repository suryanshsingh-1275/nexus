import { db } from '../../lib/db'

export const findUserByEmail = async (email: string) => {
  return db.user.findUnique({ where: { email } })
}

export const createUser = async (data: {
  email: string
  name?: string
  password: string
}) => {
  return db.user.create({
    data: { email, name: data.name || null, password },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  })
}

export const findUserById = async (id: string) => {
  return db.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  })
}

export const updateUser = async (id: string, data: { name?: string }) => {
  return db.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, role: true, updatedAt: true },
  })
}
