# runpingzhai.top - Ryan 的个人网站

> 🏗️ **域名状态**：`runpingzhai.top` 正在备案中，备案完成前可通过服务器 IP `47.98.204.143` 访问。
>
> 📌 **GitHub 仓库**：`ryanrpzhai/Claw`

---

## 🏠 网站定位与整体结构

这是 **Ryan Zhai 的个人主页**，整个网站由一个首页 + 多个独立子项目组成，作为个人作品展示和内容输出的统一入口。

### 网站四大板块

```
runpingzhai.top
    │
    ├── 🏠 首页 Hero        → 个人品牌展示（"Hi, I'm Ryan Zhai"）
    │
    ├── 🚀 项目展示         → 我自己开发的小项目（目前 2 个，持续增加中）
    │   ├── 趣课堂 ClassGame    → 互动教育课堂游戏平台（已上线）
    │   ├── HealthVault         → Apple 健康数据可视化（已上线）
    │   └── 更多探索...          → Coming Soon
    │
    ├── ✏️ 文章日志          → 记录想法、分享经验（尚未部署，占位中）
    │
    └── 👤 关于我            → 个人介绍（教育背景、工作经历、兴趣）
```

### 设计理念

- **单页个人主站**（`main-site/index.html`）：纯静态 HTML，暗色主题，中英双语切换，包含 Hero、Projects、Blog、About 四个锚点区域
- **子项目独立开发**：每个小项目（趣课堂、HealthVault 等）都是独立的 React SPA，放在同一仓库不同目录，通过 Nginx 路由到不同 URL 子路径
- **统一后端 API**：所有子项目共享同一个 Express 后端（认证、数据库等）
- **渐进式扩展**：博客系统尚未开发，目前主站用占位符展示；后续新项目只需加一个目录 + 更新 Nginx 配置即可接入

---

## 🌐 部署架构总览

本项目是一个**多站点单仓库（Monorepo）** 架构，统一部署在一台阿里云轻量应用服务器上，通过 Nginx 反向代理将不同 URL 路径分发到不同的前端应用和 API 后端。

```
用户浏览器
    │
    ▼
阿里云服务器 (47.98.204.143)
    │
    ▼
Nginx (监听 80 端口)
    │
    ├── /                  → 个人主站首页       (/var/www/main-site/)
    ├── /classgame/        → 趣课堂 ClassGame   (/var/www/classgame/)
    ├── /health/           → HealthVault 健康数据 (/var/www/health-vault/)
    └── /api/              → Node.js API 后端    (proxy → localhost:3001)
```

| 子项目 | 本地路径 | 服务器路径 | 状态 | 说明 |
|--------|----------|------------|------|------|
| 个人主站 | `main-site/` | `/var/www/main-site/` | ✅ 已上线 | 单页静态首页（Hero + Projects + Blog + About） |
| 趣课堂 | `src/` → 构建到 `dist/` | `/var/www/classgame/` | ✅ 已上线 | 16 种互动教育课堂游戏平台 |
| HealthVault | `health-vault/` → 构建到 `health-vault/dist/` | `/var/www/health-vault/` | ✅ 已上线 | Apple 健康数据可视化分析仪表盘 |
| 博客系统 | 尚未开发 | 待定 | ⏳ 规划中 | 文章日志，主站已预留 Blog 区域占位 |
| API 后端 | `server/` | `/opt/claw-server/` | ✅ 已上线 | Express + SQLite 统一 API 服务 |

---

## 🛠️ 技术栈

### 前端（Claw 主项目 + HealthVault）
- **React 19** + **TypeScript 5.9**
- **Vite 8** (构建工具)
- **Tailwind CSS 4** (通过 @tailwindcss/vite 插件)
- **React Router DOM 7** (路由)
- **Framer Motion 12** (动画)
- **Lucide React** (图标库)
- **Recharts** (HealthVault 图表，仅 health-vault 子项目)

### 后端（server/）
- **Express 5** (Web 框架)
- **Drizzle ORM** + **better-sqlite3** (SQLite ORM)
- **jsonwebtoken** (JWT 认证)
- **Nodemailer** (邮件发送，SMTP)
- **tsx** (TypeScript 运行时)

### 部署
- **阿里云轻量应用服务器** (Ubuntu)
- **Nginx** (反向代理 + 静态文件服务)
- **PM2** (Node.js 进程管理)
- **Let's Encrypt** (备案后 SSL 证书，预留配置)

---

## 📁 项目目录结构

```
Claw/
├── README.md                    ← 本文件（项目总览）
├── DEPLOY.md                    ← 阿里云部署详细教程
├── deploy.sh                    ← 一键部署脚本（服务器上运行）
├── nginx.conf                   ← Nginx 多站点配置文件
├── package.json                 ← 前端主项目依赖
├── vite.config.ts               ← Vite 构建 + 开发服务器配置
├── vercel.json                  ← Vercel 配置（备用部署方案）
├── tsconfig*.json               ← TypeScript 配置
├── eslint.config.js             ← ESLint 配置
│
├── main-site/                   ← 📌 个人主站
│   └── index.html               ← 静态占位页
│
├── src/                         ← 📌 Claw 趣课堂前端源码
│   ├── main.tsx                 ← 入口（BrowserRouter base="/classgame"）
│   ├── App.tsx                  ← 路由定义
│   ├── api/client.ts            ← API 客户端（JWT 自动附加 + 401 处理）
│   ├── auth/AuthContext.tsx      ← 认证状态管理 Context
│   ├── i18n/                    ← 国际化（中英双语）
│   │   ├── LanguageContext.tsx   ← 语言切换 Context
│   │   ├── zh-CN.ts             ← 中文翻译 (23KB)
│   │   └── en-US.ts             ← 英文翻译 (22KB)
│   ├── types/index.ts           ← 所有 TypeScript 类型定义
│   ├── data/
│   │   ├── gameTemplates.ts     ← 16 种游戏模板配置
│   │   └── questionBanks.ts     ← 内置题库数据 (58KB)
│   ├── components/              ← 通用组件
│   │   ├── Layout.tsx           ← 布局（Header + Outlet + Footer）
│   │   ├── Header.tsx           ← 顶部导航栏
│   │   ├── Footer.tsx           ← 页脚
│   │   ├── FilterBar.tsx        ← 游戏筛选栏
│   │   ├── GameCard.tsx         ← 游戏卡片
│   │   └── GameIcon.tsx         ← 游戏图标组件
│   ├── pages/                   ← 页面组件
│   │   ├── HomePage.tsx         ← 游戏大厅首页
│   │   ├── GameDetailPage.tsx   ← 游戏详情 + 题库选择
│   │   ├── GamePlayPage.tsx     ← 游戏进行页（懒加载）
│   │   ├── CustomBankEditorPage.tsx ← 自定义题库编辑器 (42KB)
│   │   ├── LoginPage.tsx        ← 邮箱验证码登录
│   │   └── MyBanksPage.tsx      ← 我的题库管理
│   ├── games/                   ← 16 种游戏组件 + 通用组件
│   │   ├── QuizGame.tsx         ← 知识竞答
│   │   ├── SpinWheelGame.tsx    ← 幸运转盘
│   │   ├── WhackAMoleGame.tsx   ← 打地鼠
│   │   ├── MemoryCardsGame.tsx  ← 记忆翻牌
│   │   ├── TreasureBoxGame.tsx  ← 开宝箱
│   │   ├── AnagramGame.tsx      ← 字母排序
│   │   ├── SentenceOrderGame.tsx← 句子排序
│   │   ├── GroupSortGame.tsx    ← 分组归类
│   │   ├── TrueFalseGame.tsx    ← 判断正误
│   │   ├── FillBlankGame.tsx    ← 填空挑战
│   │   ├── BalloonPopGame.tsx   ← 气球爆破
│   │   ├── MazeChaseGame.tsx    ← 迷宫追逐
│   │   ├── HangmanGame.tsx      ← 猜词游戏
│   │   ├── WordSearchGame.tsx   ← 单词搜索
│   │   ├── SpeedMatchGame.tsx   ← 速度配对
│   │   ├── BombGame.tsx         ← 炸弹拆除
│   │   ├── GameHeader.tsx       ← 游戏通用顶栏
│   │   └── GameResultScreen.tsx ← 游戏结算界面
│   └── utils/
│       └── customBankStorage.ts ← 自定义题库本地存储工具
│
├── server/                      ← 📌 Node.js API 后端
│   ├── package.json
│   ├── .env.example             ← 环境变量模板
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts             ← Express 主入口（端口 3001）
│       ├── env.ts               ← .env 文件加载器
│       ├── db/
│       │   ├── index.ts         ← Drizzle ORM + SQLite 初始化
│       │   ├── schema.ts        ← 4 张表 Schema
│       │   └── migrate.ts       ← 建表迁移脚本
│       ├── middleware/
│       │   └── auth.ts          ← JWT 认证中间件
│       ├── routes/
│       │   ├── auth.ts          ← 认证路由（验证码登录）
│       │   ├── banks.ts         ← 题库 CRUD
│       │   └── health.ts        ← 健康数据 CRUD
│       └── services/
│           └── email.ts         ← 邮件发送（Nodemailer SMTP）
│
├── health-vault/                ← 📌 HealthVault 健康数据子项目
│   ├── package.json
│   ├── vite.config.ts           ← base: '/health/'
│   └── src/
│       ├── App.tsx              ← 路由（登录 / 上传 / 仪表盘）
│       ├── main.tsx
│       ├── api/client.ts        ← 共享 API 客户端
│       ├── auth/AuthContext.tsx  ← 共享认证上下文
│       ├── i18n/LanguageContext.tsx ← 国际化（含健康数据翻译）
│       ├── pages/
│       │   ├── LoginPage.tsx    ← 登录
│       │   ├── UploadPage.tsx   ← 数据上传
│       │   └── DashboardPage.tsx← 健康仪表盘
│       ├── components/dashboard/ ← 12 个仪表盘组件
│       │   ├── HealthScoreCard.tsx    ← 健康评分
│       │   ├── HealthRiskCard.tsx     ← 风险预警
│       │   ├── HeartRateSection.tsx   ← 心率
│       │   ├── BloodOxygenSection.tsx ← 血氧
│       │   ├── HRVSection.tsx         ← 心率变异性
│       │   ├── SleepSection.tsx       ← 睡眠
│       │   ├── StepsSection.tsx       ← 步数
│       │   ├── ActivitySection.tsx    ← 活动量
│       │   ├── VO2MaxSection.tsx      ← 最大摄氧量
│       │   ├── StatsBar.tsx           ← 统计栏
│       │   ├── TopImprovements.tsx    ← 改善建议
│       │   └── WeeklyInsights.tsx     ← 每周洞察
│       └── utils/
│           ├── analytics.ts          ← 数据分析
│           ├── deepAnalysis.ts       ← 深度分析 (27KB)
│           └── parseHealthData.ts    ← 数据解析 (18KB)
│
└── public/                      ← 静态资源
    └── game-covers/             ← 16 种游戏封面图
```

---

## 🎮 Claw 趣课堂 - 16 种游戏类型

| # | ID | 名称 | 分类 | 适用学科 |
|---|-----|------|------|----------|
| 1 | `quiz` | 知识竞答 | 竞技 | 全部 |
| 2 | `spin-wheel` | 幸运转盘 | 趣味 | 全部 |
| 3 | `whack-a-mole` | 打地鼠 | 竞技 | 全部 |
| 4 | `memory-cards` | 记忆翻牌 | 练习 | 全部 |
| 5 | `treasure-box` | 开宝箱 | 趣味 | 全部 |
| 6 | `anagram` | 字母排序 | 练习 | 英语 |
| 7 | `sentence-order` | 句子排序 | 练习 | 语文、英语 |
| 8 | `group-sort` | 分组归类 | 练习 | 全部 |
| 9 | `true-false` | 判断正误 | 竞技 | 全部 |
| 10 | `fill-blank` | 填空挑战 | 练习 | 全部 |
| 11 | `balloon-pop` | 气球爆破 | 趣味 | 全部 |
| 12 | `maze-chase` | 迷宫追逐 | 竞技 | 全部 |
| 13 | `hangman` | 猜词游戏 | 趣味 | 语文、英语 |
| 14 | `word-search` | 单词搜索 | 练习 | 英语 |
| 15 | `speed-match` | 速度配对 | 竞技 | 全部 |
| 16 | `bomb-game` | 炸弹拆除 | 竞技 | 全部 |

**学科**：语文、数学、英语、理科
**年级段**：小学、初中、高中
**分类**：竞技、练习、趣味

---

## 🔗 路由设计

### Claw 前端路由（base: `/classgame/`）

| 路径 | 组件 | 布局 | 说明 |
|------|------|------|------|
| `/` | HomePage | Layout | 游戏大厅首页，16 种游戏卡片网格 |
| `/game/:gameId` | GameDetailPage | Layout | 游戏详情，选择/管理题库 |
| `/game/:gameId/custom` | CustomBankEditorPage | Layout | 自定义题库编辑器 |
| `/my-banks` | MyBanksPage | Layout | 我的题库管理 |
| `/login` | LoginPage | 无（全屏） | 邮箱验证码登录 |
| `/play/:gameId/:bankId` | GamePlayPage | 无（全屏） | 游戏进行中（懒加载游戏组件） |
| `*` | → 重定向到 `/` | - | 404 兜底 |

### API 路由（端口 3001）

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/ping` | ❌ | 健康检查 |
| POST | `/api/auth/send-code` | ❌ | 发送邮箱验证码（60s 频率限制） |
| POST | `/api/auth/verify-code` | ❌ | 验证码登录/自动注册 |
| GET | `/api/auth/me` | ✅ | 获取当前用户信息 |
| PUT | `/api/auth/me` | ✅ | 更新昵称/头像 |
| GET | `/api/banks` | ✅ | 获取我的题库列表 |
| GET | `/api/banks/public` | ✅ | 浏览公开题库（支持筛选） |
| GET | `/api/banks/:id` | ✅ | 获取题库详情（含题目数据） |
| POST | `/api/banks` | ✅ | 创建题库 |
| PUT | `/api/banks/:id` | ✅ | 更新题库（仅创建者） |
| DELETE | `/api/banks/:id` | ✅ | 删除题库（仅创建者） |
| GET | `/api/health` | ✅ | 获取健康数据（支持日期/类型筛选） |
| GET | `/api/health/summary` | ✅ | 健康数据概览统计 |
| POST | `/api/health` | ✅ | 上传单条健康数据 |
| POST | `/api/health/batch` | ✅ | 批量上传（上限 500 条） |
| DELETE | `/api/health/:id` | ✅ | 删除单条记录 |

---

## 🗄️ 数据库设计（SQLite + Drizzle ORM）

4 张表，数据库文件位于 `server/data/claw.db`，启用 WAL 模式和外键约束。

### users 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 自增主键 |
| email | TEXT UNIQUE | 邮箱（唯一） |
| nickname | TEXT | 昵称 |
| avatar_url | TEXT | 头像 URL |
| created_at | TEXT | 创建时间 |
| updated_at | TEXT | 更新时间 |

### email_codes 验证码表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 自增主键 |
| email | TEXT | 邮箱 |
| code | TEXT | 6 位验证码 |
| expires_at | TEXT | 过期时间（5 分钟） |
| used | INTEGER | 是否已使用 |
| created_at | TEXT | 创建时间 |

### question_banks 题库表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 自增主键 |
| user_id | INTEGER FK | 创建者 |
| title | TEXT | 标题 |
| description | TEXT | 描述 |
| game_type | TEXT | 游戏类型 |
| subject | TEXT | 学科（默认"英语"） |
| grade_level | TEXT | 年级段（默认"小学"） |
| questions | TEXT | 题目 JSON 字符串 |
| is_public | INTEGER | 是否公开 |
| created_at / updated_at | TEXT | 时间戳 |

### health_records 健康数据表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 自增主键 |
| user_id | INTEGER FK | 用户 |
| record_date | TEXT | 记录日期 (YYYY-MM-DD) |
| data_type | TEXT | 数据类型 |
| data | TEXT | 结构化数据 JSON |
| source | TEXT | 数据来源 |
| created_at | TEXT | 创建时间 |

---

## 🔐 认证系统

- **邮箱验证码免密登录**：发送 6 位验证码到邮箱，5 分钟有效
- **频率限制**：同一邮箱 60 秒内只能发一次
- **JWT Token**：30 天有效期，Bearer Token 方式
- **自动注册**：首次验证码登录自动创建用户（用邮箱前缀作昵称）
- **前端持久化**：AuthContext + localStorage（`claw-token`、`claw-user`）
- **全局 401 处理**：API client 收到 401 自动触发 `auth:logout` 自定义事件
- **邮件服务**：Nodemailer + SMTP（QQ 邮箱），未配置时验证码打印到控制台

---

## 🌍 国际化（i18n）

- 支持 **中文 (zh)** 和 **英文 (en)**
- 基于 React Context 实现，localStorage 持久化，跨 Tab 同步
- 两个核心函数：
  - `t(key)` - 翻译文本键
  - `d(value)` - 翻译展示值（学科/年级/分类名称）
- 翻译文件：`src/i18n/zh-CN.ts` (23KB)、`src/i18n/en-US.ts` (22KB)

---

## 🚀 本地开发

### 前提条件
- Node.js 20+
- npm

### 启动步骤

```bash
# 1. 安装前端依赖
npm install

# 2. 安装后端依赖
cd server && npm install && cd ..

# 3. 配置后端环境变量（可选，不配置 SMTP 则验证码打印到控制台）
cp server/.env.example server/.env
# 编辑 server/.env 填入实际值

# 4. 启动后端 API（端口 3001）
cd server && npm run dev

# 5. 启动前端开发服务器（另一个终端，端口 5173）
npm run dev

# 6. （可选）启动 HealthVault 开发服务器（端口 5174）
cd health-vault && npm install && npm run dev
```

### 本地访问地址

| 路径 | 说明 |
|------|------|
| `http://localhost:5173/` | 个人主站（模拟 nginx 行为） |
| `http://localhost:5173/classgame/` | Claw 趣课堂 |
| `http://localhost:5173/health/` | HealthVault（代理到 5174 或 fallback dist） |
| `http://localhost:3001/api/ping` | API 健康检查 |

### Vite 开发配置特点
- `base: '/classgame/'` 匹配生产环境子路径
- 自定义中间件模拟多站点：`/` → main-site、`/health` → 5174 代理
- `/api` 请求代理到 `localhost:3001`

---

## 📦 构建

```bash
# 构建 Claw 前端
npm run build          # 输出到 dist/

# 构建 HealthVault
cd health-vault && npm run build   # 输出到 health-vault/dist/
```

---

## 🖥️ 服务器部署

### 服务器信息
- **云服务商**：阿里云轻量应用服务器
- **服务器 IP**：`47.98.204.143`
- **操作系统**：Ubuntu
- **域名**：`runpingzhai.top`（备案中）

### 服务器目录结构
```
/var/www/main-site/      ← 个人主站静态文件
/var/www/classgame/      ← Claw 前端构建产物
/var/www/health-vault/   ← HealthVault 前端构建产物
/opt/claw-server/        ← Node.js API 后端代码
/opt/claw-server/data/   ← SQLite 数据库文件
```

### 部署方式

#### 方式一：完整部署（首次或重大更新）
```bash
# 本地：推送代码到 GitHub
git add . && git commit -m "update" && git push origin main

# 服务器：拉取并运行部署脚本
ssh root@47.98.204.143
cd /path/to/Claw
git pull origin main
sudo bash deploy.sh
```

#### 方式二：仅更新前端（日常更新）
```bash
# 本地构建
npm run build
cd health-vault && npm run build && cd ..

# 上传到服务器
scp -r dist/* root@47.98.204.143:/var/www/classgame/
scp -r health-vault/dist/* root@47.98.204.143:/var/www/health-vault/
```

#### 方式三：仅更新后端
```bash
# 上传后端代码
scp -r server/* root@47.98.204.143:/opt/claw-server/

# 在服务器上重启
ssh root@47.98.204.143
cd /opt/claw-server && npm install --production
pm2 restart claw-server
```

### deploy.sh 脚本做的事情（8 步）
1. 系统更新 + 安装 Nginx
2. 安装 Node.js 20.x + PM2
3. 创建 4 个目录
4. 部署个人主站占位页
5. 复制 Claw 前端 dist 到 `/var/www/classgame/`
6. 部署 API 后端（npm install、数据库迁移、PM2 启动）
7. 配置 Nginx
8. 启动 Nginx

### Nginx 优化配置
- Gzip 压缩（JS/CSS/JSON/SVG/font 等）
- 静态资源缓存：`/assets/` 1 年 immutable，图片 7 天
- SPA fallback（try_files → index.html）
- 安全头：X-Frame-Options、X-Content-Type-Options、X-XSS-Protection
- 隐藏文件禁止访问（如 .git）

---

## 🔧 服务器常用命令

```bash
# 后端管理
pm2 status                    # 查看运行状态
pm2 logs claw-server          # 查看日志
pm2 restart claw-server       # 重启后端
pm2 stop claw-server          # 停止后端

# Nginx 管理
nginx -t                      # 测试配置
systemctl restart nginx       # 重启 Nginx
systemctl status nginx        # 查看状态

# 查看日志
tail -f /var/log/nginx/runpingzhai.access.log
tail -f /var/log/nginx/runpingzhai.error.log

# 测试 API
curl http://47.98.204.143/api/ping
```

---

## 📋 备案完成后的 TODO

1. **修改 Nginx 配置**：将 `server_name _;` 改为 `server_name runpingzhai.top www.runpingzhai.top;`
2. **添加 DNS 解析**：在阿里云控制台添加 A 记录指向 `47.98.204.143`
3. **申请 SSL 证书**：
   ```bash
   apt install -y certbot python3-certbot-nginx
   certbot --nginx -d runpingzhai.top -d www.runpingzhai.top
   ```
4. **启用 HTTPS 配置**：取消 `nginx.conf` 中 HTTPS server 块的注释
5. **更新 CORS 配置**：`server/src/index.ts` 中已预置 `https://runpingzhai.top`

---

## ⚙️ 环境变量（server/.env）

```env
PORT=3001                          # API 端口
JWT_SECRET=<随机字符串>             # JWT 签名密钥
SMTP_HOST=smtp.qq.com              # SMTP 服务器
SMTP_PORT=465                      # SMTP 端口
SMTP_USER=your-email@qq.com        # 发件邮箱
SMTP_PASS=your-smtp-auth-code      # SMTP 授权码
SMTP_FROM="Claw 课堂游戏" <email>  # 发件人显示
DB_PATH=./data/claw.db             # 数据库文件路径
```

---

## 📝 版本更新记录

### 2026-03-29
- 全站代码审查修复 34 处问题
- 完善 README 项目文档

### 2026-03-28
- 添加 HealthVault 健康数据分析平台
- 后端 API 增加健康数据路由
- 全站国际化完善
- 游戏组件代码优化

### 2026-03-27
- HealthVault 仪表盘 12 个组件开发
- 深度数据分析模块
- 国际化翻译补全

### 2026-03-22 - 2026-03-25
- Claw 趣课堂核心功能开发
- 16 种游戏组件实现
- 题库系统（内置 + 自定义）
- 邮箱验证码认证系统
- 阿里云服务器部署配置

---

*最后更新: 2026-03-29*
