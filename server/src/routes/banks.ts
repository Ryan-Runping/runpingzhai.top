/**
 * 题库路由
 * GET    /api/banks          - 获取当前用户的题库列表
 * GET    /api/banks/:id      - 获取题库详情
 * POST   /api/banks          - 创建题库
 * PUT    /api/banks/:id      - 更新题库
 * DELETE /api/banks/:id      - 删除题库
 * GET    /api/banks/public   - 浏览公开题库
 */
import { Router } from 'express'
import type { Request, Response } from 'express'
import { db, schema } from '../db/index.js'
import { eq, and, desc } from 'drizzle-orm'
import { authMiddleware, type AuthenticatedRequest } from '../middleware/auth.js'

const router = Router()

// 所有题库路由都需要登录
router.use(authMiddleware)

// ==================== 获取公开题库 ====================
router.get('/public', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const { gameType, subject, gradeLevel } = authReq.query

      const banks = await db.query.questionBanks.findMany({
        where: eq(schema.questionBanks.isPublic, true),
        orderBy: [desc(schema.questionBanks.createdAt)],
      })

      // 应用筛选
      let filtered = banks
      if (gameType && typeof gameType === 'string') {
        filtered = filtered.filter(b => b.gameType === gameType)
      }
      if (subject && typeof subject === 'string') {
        filtered = filtered.filter(b => b.subject === subject)
      }
      if (gradeLevel && typeof gradeLevel === 'string') {
        filtered = filtered.filter(b => b.gradeLevel === gradeLevel)
      }

      res.json(
        filtered.map(b => {
          let questionCount = 0
          try { questionCount = JSON.parse(b.questions).length } catch { /* ignore */ }
          return {
            id: b.id,
            title: b.title,
            description: b.description,
            gameType: b.gameType,
            subject: b.subject,
            gradeLevel: b.gradeLevel,
            questionCount,
            isPublic: b.isPublic,
            createdAt: b.createdAt,
            isOwner: b.userId === authReq.user.userId,
          }
        })
      )
    } catch (err) {
      console.error('get public banks error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 获取用户自己的题库列表 ====================
router.get('/', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const banks = await db.query.questionBanks.findMany({
        where: eq(schema.questionBanks.userId, authReq.user.userId),
        orderBy: [desc(schema.questionBanks.updatedAt)],
      })

      res.json(
        banks.map(b => {
          let questionCount = 0
          try { questionCount = JSON.parse(b.questions).length } catch { /* ignore */ }
          return {
            id: b.id,
            title: b.title,
            description: b.description,
            gameType: b.gameType,
            subject: b.subject,
            gradeLevel: b.gradeLevel,
            questionCount,
            isPublic: b.isPublic,
            createdAt: b.createdAt,
            updatedAt: b.updatedAt,
          }
        })
      )
    } catch (err) {
      console.error('get banks error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 获取题库详情 ====================
router.get('/:id', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const bankId = parseInt(req.params.id as string)
      if (isNaN(bankId)) {
        res.status(400).json({ error: '无效的题库 ID' })
        return
      }

      const bank = await db.query.questionBanks.findFirst({
        where: eq(schema.questionBanks.id, bankId),
      })

      if (!bank) {
        res.status(404).json({ error: '题库不存在' })
        return
      }

      // 只有创建者或公开题库才可以查看
      if (bank.userId !== authReq.user.userId && !bank.isPublic) {
        res.status(403).json({ error: '无权查看此题库' })
        return
      }

      let questions: unknown[] = []
      try { questions = JSON.parse(bank.questions) } catch { /* ignore */ }

      res.json({
        id: bank.id,
        title: bank.title,
        description: bank.description,
        gameType: bank.gameType,
        subject: bank.subject,
        gradeLevel: bank.gradeLevel,
        questions,
        isPublic: bank.isPublic,
        createdAt: bank.createdAt,
        updatedAt: bank.updatedAt,
        isOwner: bank.userId === authReq.user.userId,
      })
    } catch (err) {
      console.error('get bank detail error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 创建题库 ====================
router.post('/', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const { title, description, gameType, subject, gradeLevel, questions, isPublic } = authReq.body

      // 参数验证
      if (!title || typeof title !== 'string' || title.trim().length === 0) {
        res.status(400).json({ error: '请提供题库标题' })
        return
      }
      if (!gameType || typeof gameType !== 'string') {
        res.status(400).json({ error: '请选择游戏类型' })
        return
      }
      if (!questions || !Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({ error: '题库必须包含至少一道题目' })
        return
      }

      const result = await db
        .insert(schema.questionBanks)
        .values({
          userId: authReq.user.userId,
          title: title.trim(),
          description: description || null,
          gameType,
          subject: subject || '英语',
          gradeLevel: gradeLevel || '小学',
          questions: JSON.stringify(questions),
          isPublic: isPublic ?? false,
        })
        .returning()

      const bank = result[0]

      res.status(201).json({
        id: bank.id,
        title: bank.title,
        description: bank.description,
        gameType: bank.gameType,
        subject: bank.subject,
        gradeLevel: bank.gradeLevel,
        questionCount: questions.length,
        isPublic: bank.isPublic,
        createdAt: bank.createdAt,
      })
    } catch (err) {
      console.error('create bank error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 更新题库 ====================
router.put('/:id', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const bankId = parseInt(req.params.id as string)
      if (isNaN(bankId)) {
        res.status(400).json({ error: '无效的题库 ID' })
        return
      }

      // 验证所有权
      const bank = await db.query.questionBanks.findFirst({
        where: and(
          eq(schema.questionBanks.id, bankId),
          eq(schema.questionBanks.userId, authReq.user.userId),
        ),
      })

      if (!bank) {
        res.status(404).json({ error: '题库不存在或无权修改' })
        return
      }

      const { title, description, gameType, subject, gradeLevel, questions, isPublic } = authReq.body

      const updates: Record<string, unknown> = {
        updatedAt: new Date().toISOString(),
      }

      if (title !== undefined) {
        if (typeof title !== 'string' || title.trim().length === 0) {
          res.status(400).json({ error: '标题不能为空' })
          return
        }
        updates.title = title.trim()
      }
      if (description !== undefined) updates.description = description
      if (gameType !== undefined) updates.gameType = gameType
      if (subject !== undefined) updates.subject = subject
      if (gradeLevel !== undefined) updates.gradeLevel = gradeLevel
      if (questions !== undefined) {
        if (!Array.isArray(questions) || questions.length === 0) {
          res.status(400).json({ error: '题库必须包含至少一道题目' })
          return
        }
        updates.questions = JSON.stringify(questions)
      }
      if (isPublic !== undefined) updates.isPublic = isPublic

      await db
        .update(schema.questionBanks)
        .set(updates)
        .where(eq(schema.questionBanks.id, bankId))

      const updated = await db.query.questionBanks.findFirst({
        where: eq(schema.questionBanks.id, bankId),
      })

      if (!updated) {
        res.status(500).json({ error: '更新后查询失败' })
        return
      }

      let updatedQuestionCount = 0
      try { updatedQuestionCount = JSON.parse(updated.questions).length } catch { /* ignore */ }

      res.json({
        id: updated.id,
        title: updated.title,
        description: updated.description,
        gameType: updated.gameType,
        subject: updated.subject,
        gradeLevel: updated.gradeLevel,
        questionCount: updatedQuestionCount,
        isPublic: updated.isPublic,
        updatedAt: updated.updatedAt,
      })
    } catch (err) {
      console.error('update bank error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 删除题库 ====================
router.delete('/:id', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const bankId = parseInt(req.params.id as string)
      if (isNaN(bankId)) {
        res.status(400).json({ error: '无效的题库 ID' })
        return
      }

      // 验证所有权
      const bank = await db.query.questionBanks.findFirst({
        where: and(
          eq(schema.questionBanks.id, bankId),
          eq(schema.questionBanks.userId, authReq.user.userId),
        ),
      })

      if (!bank) {
        res.status(404).json({ error: '题库不存在或无权删除' })
        return
      }

      await db
        .delete(schema.questionBanks)
        .where(eq(schema.questionBanks.id, bankId))

      res.json({ message: '题库已删除' })
    } catch (err) {
      console.error('delete bank error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

export default router
