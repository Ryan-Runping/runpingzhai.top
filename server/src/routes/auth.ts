/**
 * 认证路由
 * POST /api/auth/send-code   - 发送验证码
 * POST /api/auth/verify-code - 验证码登录/注册
 * GET  /api/auth/me          - 获取当前用户信息
 * PUT  /api/auth/me          - 更新用户信息
 */
import { Router } from 'express'
import type { Request, Response } from 'express'
import { db, schema } from '../db/index.js'
import { eq, and, desc } from 'drizzle-orm'
import { signToken, authMiddleware, type AuthenticatedRequest } from '../middleware/auth.js'
import { sendVerificationCode } from '../services/email.js'

const router = Router()

// ==================== 发送验证码 ====================
router.post('/send-code', async (req: Request, res: Response) => {
  try {
    const { email } = req.body

    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: '请提供邮箱地址' })
      return
    }

    // 简单的邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: '邮箱格式不正确' })
      return
    }

    // 频率限制：同一邮箱 60 秒内只能发一次
    const recentCode = await db.query.emailCodes.findFirst({
      where: eq(schema.emailCodes.email, email.toLowerCase()),
      orderBy: [desc(schema.emailCodes.createdAt)],
    })

    if (recentCode) {
      const createdAt = new Date(recentCode.createdAt).getTime()
      const now = Date.now()
      if (now - createdAt < 60_000) {
        res.status(429).json({ error: '请 60 秒后再试' })
        return
      }
    }

    // 生成 6 位验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString()

    // 使该邮箱所有旧的未使用验证码失效
    await db
      .update(schema.emailCodes)
      .set({ used: true })
      .where(
        and(
          eq(schema.emailCodes.email, email.toLowerCase()),
          eq(schema.emailCodes.used, false),
        )
      )

    // 存入数据库，5 分钟后过期
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()
    await db.insert(schema.emailCodes).values({
      email: email.toLowerCase(),
      code,
      expiresAt,
    })

    // 发送邮件
    const sent = await sendVerificationCode(email, code)
    if (!sent) {
      res.status(500).json({ error: '验证码发送失败，请稍后再试' })
      return
    }

    res.json({ message: '验证码已发送', expiresIn: 300 })
  } catch (err) {
    console.error('send-code error:', err)
    res.status(500).json({ error: '服务器内部错误' })
  }
})

// ==================== 验证码登录/注册 ====================
router.post('/verify-code', async (req: Request, res: Response) => {
  try {
    const { email, code } = req.body

    if (!email || !code) {
      res.status(400).json({ error: '请提供邮箱和验证码' })
      return
    }

    // 查找未使用且未过期的验证码
    const record = await db.query.emailCodes.findFirst({
      where: and(
        eq(schema.emailCodes.email, email.toLowerCase()),
        eq(schema.emailCodes.code, code),
        eq(schema.emailCodes.used, false),
      ),
      orderBy: [desc(schema.emailCodes.createdAt)],
    })

    if (!record) {
      res.status(400).json({ error: '验证码不正确' })
      return
    }

    // 检查是否过期
    if (new Date(record.expiresAt).getTime() < Date.now()) {
      res.status(400).json({ error: '验证码已过期，请重新获取' })
      return
    }

    // 标记验证码已使用
    await db
      .update(schema.emailCodes)
      .set({ used: true })
      .where(eq(schema.emailCodes.id, record.id))

    // 查找或创建用户
    let user = await db.query.users.findFirst({
      where: eq(schema.users.email, email.toLowerCase()),
    })

    if (!user) {
      // 新用户注册：用邮箱前缀作为默认昵称
      const nickname = email.split('@')[0]
      const result = await db
        .insert(schema.users)
        .values({
          email: email.toLowerCase(),
          nickname,
        })
        .returning()
      user = result[0]
    }

    // 签发 JWT
    const token = signToken({ userId: user.id, email: user.email })

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
      },
    })
  } catch (err) {
    console.error('verify-code error:', err)
    res.status(500).json({ error: '服务器内部错误' })
  }
})

// ==================== 获取当前用户信息 ====================
router.get('/me', authMiddleware, (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const user = await db.query.users.findFirst({
        where: eq(schema.users.id, authReq.user.userId),
      })

      if (!user) {
        res.status(404).json({ error: '用户不存在' })
        return
      }

      res.json({
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      })
    } catch (err) {
      console.error('get me error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 更新用户信息 ====================
router.put('/me', authMiddleware, (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const { nickname, avatarUrl } = authReq.body

      const updates: Record<string, string> = {}
      if (nickname && typeof nickname === 'string') {
        if (nickname.length > 20) {
          res.status(400).json({ error: '昵称不能超过 20 个字符' })
          return
        }
        updates.nickname = nickname
      }
      if (avatarUrl && typeof avatarUrl === 'string') {
        updates.avatarUrl = avatarUrl
      }

      if (Object.keys(updates).length === 0) {
        res.status(400).json({ error: '没有需要更新的字段' })
        return
      }

      await db
        .update(schema.users)
        .set({ ...updates, updatedAt: new Date().toISOString() })
        .where(eq(schema.users.id, authReq.user.userId))

      const user = await db.query.users.findFirst({
        where: eq(schema.users.id, authReq.user.userId),
      })

      if (!user) {
        res.status(404).json({ error: '用户不存在' })
        return
      }

      res.json({
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
      })
    } catch (err) {
      console.error('update me error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

export default router
