import bcrypt from 'bcryptjs'
import jwt, { JwtPayload } from 'jsonwebtoken'
import authConfig from '../config/auth'

import { db } from '../lib/db'

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, authConfig.BCRYPT_SALT_ROUNDS)
}

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash)
}

export type TokenPayload = {
  userId: string
  email: string
}

export const signAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, authConfig.JWT_ACCESS_SECRET, {
    expiresIn: authConfig.JWT_ACCESS_EXPIRY,
  })
}

export const signRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, authConfig.JWT_REFRESH_SECRET, {
    expiresIn: authConfig.JWT_REFRESH_EXPIRY,
  })
}

export const verifyAccessToken = (token: string): TokenPayload | null => {
  try {
    return jwt.verify(
      token,
      authConfig.JWT_ACCESS_SECRET
    ) as TokenPayload
  } catch {
    return null
  }
}

export const verifyRefreshToken = (token: string): TokenPayload | null => {
  try {
    return jwt.verify(
      token,
      authConfig.JWT_REFRESH_SECRET
    ) as TokenPayload
  } catch {
    return null
  }
}

export const storeRefreshToken = async (
  userId: string,
  token: string,
  expiresAt: Date
) => {
  return db.refreshToken.create({
    data: { token, userId, expiresAt },
  })
}
