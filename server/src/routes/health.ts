/**
 * 健康数据路由
 * GET    /api/health              - 获取健康数据列表（支持日期范围和类型筛选）
 * GET    /api/health/summary      - 获取健康数据概览
 * POST   /api/health              - 上传/保存结构化健康数据
 * POST   /api/health/batch        - 批量上传健康数据
 * DELETE /api/health/:id          - 删除单条记录
 */
import { Router } from 'express'
import type { Request, Response } from 'express'
import { db, schema } from '../db/index.js'
import { eq, and, desc, gte, lte, sql } from 'drizzle-orm'
import { authMiddleware, type AuthenticatedRequest } from '../middleware/auth.js'

const router = Router()

// 所有健康数据路由都需要登录
router.use(authMiddleware)

// ==================== 获取健康数据列表 ====================
router.get('/', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const { startDate, endDate, dataType, limit: limitStr } = authReq.query

      // 构建查询条件
      const conditions = [eq(schema.healthRecords.userId, authReq.user.userId)]

      if (dataType && typeof dataType === 'string') {
        conditions.push(eq(schema.healthRecords.dataType, dataType))
      }
      if (startDate && typeof startDate === 'string') {
        conditions.push(gte(schema.healthRecords.recordDate, startDate))
      }
      if (endDate && typeof endDate === 'string') {
        conditions.push(lte(schema.healthRecords.recordDate, endDate))
      }

      const limit = limitStr ? Math.min(parseInt(limitStr as string) || 100, 500) : 100

      const records = await db.query.healthRecords.findMany({
        where: and(...conditions),
        orderBy: [desc(schema.healthRecords.recordDate)],
        limit,
      })

      res.json(
        records.map(r => ({
          id: r.id,
          recordDate: r.recordDate,
          dataType: r.dataType,
          data: JSON.parse(r.data),
          source: r.source,
          createdAt: r.createdAt,
        }))
      )
    } catch (err) {
      console.error('get health records error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 健康数据概览 ====================
router.get('/summary', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      // 使用 SQL 聚合查询代替加载全部记录
      const typeCountsResult = await db
        .select({
          dataType: schema.healthRecords.dataType,
          count: sql<number>`count(*)`,
        })
        .from(schema.healthRecords)
        .where(eq(schema.healthRecords.userId, authReq.user.userId))
        .groupBy(schema.healthRecords.dataType)

      const dateRangeResult = await db
        .select({
          earliest: sql<string>`min(${schema.healthRecords.recordDate})`,
          latest: sql<string>`max(${schema.healthRecords.recordDate})`,
          total: sql<number>`count(*)`,
        })
        .from(schema.healthRecords)
        .where(eq(schema.healthRecords.userId, authReq.user.userId))

      const typeCounts: Record<string, number> = {}
      for (const row of typeCountsResult) {
        typeCounts[row.dataType] = Number(row.count)
      }

      const totalRecords = Number(dateRangeResult[0]?.total || 0)

      res.json({
        totalRecords,
        typeCounts,
        dateRange: totalRecords > 0
          ? { earliest: dateRangeResult[0]?.earliest, latest: dateRangeResult[0]?.latest }
          : null,
      })
    } catch (err) {
      console.error('get health summary error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 上传单条健康数据 ====================
router.post('/', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const { recordDate, dataType, data, source } = authReq.body

      if (!recordDate || typeof recordDate !== 'string') {
        res.status(400).json({ error: '请提供记录日期' })
        return
      }
      if (!dataType || typeof dataType !== 'string') {
        res.status(400).json({ error: '请提供数据类型' })
        return
      }
      if (!data || typeof data !== 'object') {
        res.status(400).json({ error: '请提供结构化数据' })
        return
      }

      // 验证日期格式 (YYYY-MM-DD)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(recordDate)) {
        res.status(400).json({ error: '日期格式应为 YYYY-MM-DD' })
        return
      }

      const result = await db
        .insert(schema.healthRecords)
        .values({
          userId: authReq.user.userId,
          recordDate,
          dataType,
          data: JSON.stringify(data),
          source: source || null,
        })
        .returning()

      const record = result[0]

      res.status(201).json({
        id: record.id,
        recordDate: record.recordDate,
        dataType: record.dataType,
        data,
        source: record.source,
        createdAt: record.createdAt,
      })
    } catch (err) {
      console.error('create health record error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 批量上传健康数据 ====================
router.post('/batch', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const { records } = authReq.body

      if (!records || !Array.isArray(records) || records.length === 0) {
        res.status(400).json({ error: '请提供至少一条记录' })
        return
      }

      if (records.length > 500) {
        res.status(400).json({ error: '单次最多上传 500 条记录' })
        return
      }

      const dateRegex = /^\d{4}-\d{2}-\d{2}$/
      const values = records
        .filter((r: { recordDate?: string; dataType?: string; data?: unknown; source?: string }) =>
          r.recordDate && typeof r.recordDate === 'string' && dateRegex.test(r.recordDate) &&
          r.dataType && typeof r.dataType === 'string' &&
          r.data && typeof r.data === 'object'
        )
        .map((r: { recordDate: string; dataType: string; data: unknown; source?: string }) => ({
          userId: authReq.user.userId,
          recordDate: r.recordDate,
          dataType: r.dataType,
          data: JSON.stringify(r.data),
          source: r.source || null,
        }))

      if (values.length === 0) {
        res.status(400).json({ error: '没有有效的记录数据' })
        return
      }

      const result = await db
        .insert(schema.healthRecords)
        .values(values)
        .returning()

      res.status(201).json({
        inserted: result.length,
        message: `成功上传 ${result.length} 条记录`,
      })
    } catch (err) {
      console.error('batch health upload error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

// ==================== 删除单条记录 ====================
router.delete('/:id', (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  void (async () => {
    try {
      const recordId = parseInt(req.params.id as string)
      if (isNaN(recordId)) {
        res.status(400).json({ error: '无效的记录 ID' })
        return
      }

      // 验证所有权
      const record = await db.query.healthRecords.findFirst({
        where: and(
          eq(schema.healthRecords.id, recordId),
          eq(schema.healthRecords.userId, authReq.user.userId),
        ),
      })

      if (!record) {
        res.status(404).json({ error: '记录不存在或无权删除' })
        return
      }

      await db
        .delete(schema.healthRecords)
        .where(eq(schema.healthRecords.id, recordId))

      res.json({ message: '记录已删除' })
    } catch (err) {
      console.error('delete health record error:', err)
      res.status(500).json({ error: '服务器内部错误' })
    }
  })()
})

export default router
