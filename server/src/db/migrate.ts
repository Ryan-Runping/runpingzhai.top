/**
 * 数据库迁移脚本 - 创建所有表
 * 使用方式: npm run db:push
 */
import Database from 'better-sqlite3'
import { getEnv } from '../env.js'
import { mkdirSync } from 'fs'
import { dirname } from 'path'

const dbPath = getEnv('DB_PATH', './data/claw.db')
mkdirSync(dirname(dbPath), { recursive: true })

const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

const migrations = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    nickname TEXT NOT NULL,
    avatar_url TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS email_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    code TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS question_banks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT,
    game_type TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '英语',
    grade_level TEXT NOT NULL DEFAULT '小学',
    questions TEXT NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS health_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    record_date TEXT NOT NULL,
    data_type TEXT NOT NULL,
    data TEXT NOT NULL,
    source TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  // 索引
  `CREATE INDEX IF NOT EXISTS idx_email_codes_email ON email_codes(email)`,
  `CREATE INDEX IF NOT EXISTS idx_question_banks_user ON question_banks(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_health_records_user ON health_records(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_health_records_date ON health_records(record_date)`,
]

console.log('🔄 Running database migrations...')

for (const sql of migrations) {
  sqlite.exec(sql)
}

console.log('✅ Database migrations complete!')
console.log(`📁 Database file: ${dbPath}`)

sqlite.close()
