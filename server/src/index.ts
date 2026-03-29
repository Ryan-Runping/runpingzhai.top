/**
 * Claw API Server 主入口
 * 统一后端，同时服务 Claw（课堂游戏）和 HealthVault（健康数据）
 */
import './env.js' // 先加载环境变量

import express from 'express'
import cors from 'cors'
import { getEnv } from './env.js'

// 路由
import authRoutes from './routes/auth.js'
import banksRoutes from './routes/banks.js'
import healthRoutes from './routes/health.js'

// 数据库迁移（启动时自动建表）
import './db/migrate.js'

const app = express()
const PORT = parseInt(getEnv('PORT', '3001'))

// ==================== 中间件 ====================

// CORS - 允许前端开发时跨域访问
app.use(cors({
  origin: [
    'http://localhost:5173',         // Vite dev (Claw)
    'http://localhost:5174',         // Vite dev (HealthVault)
    'http://localhost:4173',         // Vite preview
    'http://47.98.204.143',          // 生产服务器
    'https://runpingzhai.top',       // 备案后域名
    'https://www.runpingzhai.top',
  ],
  credentials: true,
}))

// JSON body 解析（限制 5MB，考虑到题库可能比较大）
app.use(express.json({ limit: '5mb' }))

// 请求日志（简洁版）
app.use((req, _res, next) => {
  const timestamp = new Date().toISOString().slice(11, 19)
  console.log(`[${timestamp}] ${req.method} ${req.path}`)
  next()
})

// ==================== 路由注册 ====================

// 健康检查
app.get('/api/ping', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 认证相关
app.use('/api/auth', authRoutes)

// 题库管理（Claw）
app.use('/api/banks', banksRoutes)

// 健康数据（HealthVault）
app.use('/api/health', healthRoutes)

// ==================== 404 处理 ====================
app.use('/api/{*path}', (_req, res) => {
  res.status(404).json({ error: '接口不存在' })
})

// ==================== 全局错误处理 ====================
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Unhandled error:', err)
  res.status(500).json({ error: '服务器内部错误' })
})

// ==================== 启动服务 ====================
app.listen(PORT, () => {
  console.log('')
  console.log('╔══════════════════════════════════════════╗')
  console.log('║       🎮 Claw API Server Started         ║')
  console.log('╠══════════════════════════════════════════╣')
  console.log(`║  Port:  ${PORT}                             ║`)
  console.log(`║  Mode:  ${process.env.NODE_ENV || 'development'}                    ║`)
  console.log('╠══════════════════════════════════════════╣')
  console.log('║  Routes:                                 ║')
  console.log('║    GET  /api/ping          Health check   ║')
  console.log('║    POST /api/auth/send-code               ║')
  console.log('║    POST /api/auth/verify-code             ║')
  console.log('║    GET  /api/auth/me                      ║')
  console.log('║    CRUD /api/banks                        ║')
  console.log('║    CRUD /api/health                       ║')
  console.log('╚══════════════════════════════════════════╝')
  console.log('')
})
