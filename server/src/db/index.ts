import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema.js'
import { getEnv } from '../env.js'
import { mkdirSync } from 'fs'
import { dirname } from 'path'

const dbPath = getEnv('DB_PATH', './data/claw.db')

// 确保数据库目录存在
mkdirSync(dirname(dbPath), { recursive: true })

const sqlite = new Database(dbPath)

// 启用 WAL 模式（更好的并发性能）
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

export const db = drizzle(sqlite, { schema })
export { schema }
