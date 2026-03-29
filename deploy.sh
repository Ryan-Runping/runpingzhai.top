#!/bin/bash
# ============================================================
# runpingzhai.top - 一键部署脚本
# 部署架构：
#   /var/www/main-site/   → 个人主站
#   /var/www/classgame/   → Claw 互动教育游戏平台
#   /var/www/health-vault/→ HealthVault 健康数据分析
#   /opt/claw-server/     → Node.js API 后端（PM2 管理）
#
# 使用方法：在服务器上执行 bash deploy.sh
# ============================================================

set -e

echo "🚀 runpingzhai.top 部署脚本启动..."
echo "================================"

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
  echo -e "${RED}❌ 请使用 root 用户运行此脚本：sudo bash deploy.sh${NC}"
  exit 1
fi

echo ""
echo -e "${GREEN}[1/8] 更新系统并安装 Nginx...${NC}"
echo "--------------------------------"
apt update -y && apt upgrade -y
apt install -y nginx

echo ""
echo -e "${GREEN}[2/8] 安装 Node.js (如果未安装)...${NC}"
echo "--------------------------------"
if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt install -y nodejs
  echo "✅ Node.js $(node -v) 已安装"
else
  echo "ℹ️  Node.js $(node -v) 已存在"
fi

# 安装 PM2（进程管理器）
if ! command -v pm2 &> /dev/null; then
  npm install -g pm2
  echo "✅ PM2 已安装"
else
  echo "ℹ️  PM2 已存在"
fi

echo ""
echo -e "${GREEN}[3/8] 创建网站目录...${NC}"
echo "--------------------------------"
mkdir -p /var/www/main-site
mkdir -p /var/www/classgame
mkdir -p /var/www/health-vault
mkdir -p /opt/claw-server
echo "✅ 主站目录: /var/www/main-site"
echo "✅ Claw 目录: /var/www/classgame"
echo "✅ HealthVault 目录: /var/www/health-vault"
echo "✅ API 后端目录: /opt/claw-server"

echo ""
echo -e "${GREEN}[4/8] 部署个人主站占位页...${NC}"
echo "--------------------------------"
# 如果主站目录为空，放一个好看的占位页
if [ ! -f "/var/www/main-site/index.html" ]; then
  cat > /var/www/main-site/index.html << 'MAINSITE'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ryan's Site</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: #e2e8f0;
      overflow: hidden;
    }
    .container {
      text-align: center;
      padding: 2rem;
      position: relative;
      z-index: 1;
    }
    .avatar {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      margin: 0 auto 2rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 3rem;
      box-shadow: 0 0 60px rgba(59, 130, 246, 0.3);
      animation: float 3s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      background: linear-gradient(135deg, #60a5fa, #a78bfa);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .subtitle {
      font-size: 1.1rem;
      color: #94a3b8;
      margin-bottom: 2.5rem;
    }
    .links {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    .links a {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.3s;
      font-size: 0.95rem;
    }
    .links a.primary {
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      color: white;
      box-shadow: 0 4px 20px rgba(59, 130, 246, 0.3);
    }
    .links a.primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(59, 130, 246, 0.4);
    }
    .links a.secondary {
      background: rgba(255,255,255,0.05);
      color: #94a3b8;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .links a.secondary:hover {
      background: rgba(255,255,255,0.1);
      color: #e2e8f0;
      transform: translateY(-2px);
    }
    .footer {
      margin-top: 3rem;
      font-size: 0.85rem;
      color: #475569;
    }
    .bg-glow {
      position: fixed;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.15;
    }
    .bg-glow.blue { background: #3b82f6; top: -100px; right: -100px; }
    .bg-glow.purple { background: #8b5cf6; bottom: -100px; left: -100px; }
  </style>
</head>
<body>
  <div class="bg-glow blue"></div>
  <div class="bg-glow purple"></div>
  <div class="container">
    <div class="avatar">🚀</div>
    <h1>Ryan Zhai</h1>
    <p class="subtitle">Builder · Developer · Explorer</p>
    <div class="links">
      <a href="/classgame/" class="primary">🎮 Claw 互动教育平台</a>
      <a href="/health/" class="secondary">❤️ HealthVault 健康数据</a>
      <a href="https://github.com/ryanrpzhai" class="secondary" target="_blank">GitHub</a>
    </div>
    <p class="footer">🏗️ 更多内容建设中...</p>
  </div>
</body>
</html>
MAINSITE
  echo "✅ 已创建个人主站占位页"
else
  echo "ℹ️  主站已有内容，跳过占位页创建"
fi

echo ""
echo -e "${GREEN}[5/8] 部署 Claw 项目文件...${NC}"
echo "--------------------------------"
if [ -d "./dist" ]; then
  cp -r ./dist/* /var/www/classgame/
  echo "✅ 已从 ./dist/ 复制 Claw 文件到 /var/www/classgame/"
else
  echo -e "${YELLOW}⚠️  当前目录未找到 dist/ 文件夹${NC}"
  echo "   请稍后手动上传构建文件。上传命令（在本地电脑执行）："
  echo "   scp -r dist/* root@47.98.204.143:/var/www/classgame/"
fi

echo ""
echo -e "${GREEN}[6/8] 部署 API 后端服务...${NC}"
echo "--------------------------------"
if [ -d "./server" ]; then
  # 复制后端代码到服务器
  cp -r ./server/* /opt/claw-server/

  # 创建 .env 文件（如果不存在）
  if [ ! -f "/opt/claw-server/.env" ]; then
    cp /opt/claw-server/.env.example /opt/claw-server/.env
    # 生成随机 JWT 密钥
    JWT_SECRET=$(openssl rand -hex 32)
    sed -i "s/change-me-to-a-random-secret-string/$JWT_SECRET/" /opt/claw-server/.env
    echo "✅ 已创建 .env 文件并生成 JWT 密钥"
    echo -e "${YELLOW}⚠️  请编辑 /opt/claw-server/.env 配置 SMTP 邮箱${NC}"
  else
    echo "ℹ️  .env 文件已存在，跳过"
  fi

  # 安装依赖
  cd /opt/claw-server
  npm install --production
  echo "✅ 后端依赖已安装"

  # 运行数据库迁移
  npx tsx src/db/migrate.ts
  echo "✅ 数据库迁移完成"

  # 使用 PM2 启动/重启后端
  pm2 delete claw-server 2>/dev/null || true
  pm2 start "npx tsx src/index.ts" --name claw-server --cwd /opt/claw-server
  pm2 save
  pm2 startup systemd -u root --hp /root 2>/dev/null || true
  echo "✅ API 后端已通过 PM2 启动"
  cd -
else
  echo -e "${YELLOW}⚠️  未找到 server/ 目录，跳过后端部署${NC}"
fi

echo ""
echo -e "${GREEN}[7/8] 配置 Nginx...${NC}"
echo "--------------------------------"
if [ -f "./nginx.conf" ]; then
  cp ./nginx.conf /etc/nginx/sites-available/runpingzhai.conf
else
  echo -e "${RED}❌ 未找到 nginx.conf 文件${NC}"
  exit 1
fi

# 启用站点
ln -sf /etc/nginx/sites-available/runpingzhai.conf /etc/nginx/sites-enabled/
# 删除默认站点（避免冲突）
rm -f /etc/nginx/sites-enabled/default

# 设置文件权限
chown -R www-data:www-data /var/www/main-site
chown -R www-data:www-data /var/www/classgame
chown -R www-data:www-data /var/www/health-vault
chmod -R 755 /var/www/main-site
chmod -R 755 /var/www/classgame
chmod -R 755 /var/www/health-vault

# 测试配置
echo "🔍 测试 Nginx 配置..."
nginx -t

echo ""
echo -e "${GREEN}[8/8] 启动 Nginx...${NC}"
echo "--------------------------------"
systemctl enable nginx
systemctl restart nginx

echo ""
echo "================================"
echo -e "${GREEN}🎉 部署完成！${NC}"
echo "================================"
echo ""
echo -e "${CYAN}📌 你的站点架构：${NC}"
echo ""
echo "   http://47.98.204.143/              → 个人主站"
echo "   http://47.98.204.143/classgame/    → Claw 互动教育游戏平台"
echo "   http://47.98.204.143/health/       → HealthVault 健康数据分析"
echo "   http://47.98.204.143/api/ping      → API 健康检查"
echo ""
echo -e "${CYAN}📌 备案完成后：${NC}"
echo ""
echo "   https://runpingzhai.top/            → 个人主站"
echo "   https://runpingzhai.top/classgame/  → Claw 互动教育游戏平台"
echo "   https://runpingzhai.top/health/     → HealthVault 健康数据分析"
echo "   https://runpingzhai.top/api/        → API 服务"
echo ""
echo -e "${CYAN}📌 后端管理命令：${NC}"
echo ""
echo "   pm2 status                    → 查看后端运行状态"
echo "   pm2 logs claw-server          → 查看后端日志"
echo "   pm2 restart claw-server       → 重启后端"
echo "   pm2 stop claw-server          → 停止后端"
echo ""
echo -e "${CYAN}📌 下一步操作：${NC}"
echo ""
echo "  1. 🌐 打开浏览器访问: http://47.98.204.143/"
echo "  2. 🎮 访问 Claw: http://47.98.204.143/classgame/"
echo "  3. 🔌 测试 API: curl http://47.98.204.143/api/ping"
echo ""
echo "  4. 📂 如果还没有上传 Claw 构建文件，在你的电脑上执行："
echo "     cd ~/CodeBuddy/Claw"
echo "     npm run build"
echo "     scp -r dist/* root@47.98.204.143:/var/www/classgame/"
echo ""
echo "  5. 📧 配置邮箱（编辑 /opt/claw-server/.env）："
echo "     vim /opt/claw-server/.env"
echo "     pm2 restart claw-server"
echo ""
echo "  6. 📌 去阿里云备案中心提交备案: https://beian.aliyun.com/"
echo ""
echo "  7. 🔒 备案通过后，申请 SSL 证书："
echo "     apt install -y certbot python3-certbot-nginx"
echo "     certbot --nginx -d runpingzhai.top -d www.runpingzhai.top"
echo ""
