import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import { getEnv } from '../env.js'

export interface JwtPayload {
  userId: number
  email: string
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, getEnv('JWT_SECRET'), { expiresIn: '30d' })
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, getEnv('JWT_SECRET')) as JwtPayload
}

/**
 * Express 中间件：验证 JWT Token
 * 成功后将 userId, email 挂到 req 上
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: '未登录' })
    return
  }

  try {
    const token = authHeader.slice(7)
    const payload = verifyToken(token)
    // 挂载到 req 上
    ;(req as AuthenticatedRequest).user = payload
    next()
  } catch {
    res.status(401).json({ error: 'Token 无效或已过期' })
  }
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload
}
