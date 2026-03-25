#!/bin/bash
# ============================================================
# runpingzhai.top - 一键部署脚本
# 部署架构：
#   /var/www/main-site/   → 个人主站
#   /var/www/claw/        → Claw 互动教育游戏平台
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
echo -e "${GREEN}[1/6] 更新系统并安装 Nginx...${NC}"
echo "--------------------------------"
apt update -y && apt upgrade -y
apt install -y nginx

echo ""
echo -e "${GREEN}[2/6] 创建网站目录...${NC}"
echo "--------------------------------"
mkdir -p /var/www/main-site
mkdir -p /var/www/claw
echo "✅ 主站目录: /var/www/main-site"
echo "✅ Claw 目录: /var/www/claw"

echo ""
echo -e "${GREEN}[3/6] 部署个人主站占位页...${NC}"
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
      <a href="/claw/" class="primary">🎮 Claw 互动教育平台</a>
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
echo -e "${GREEN}[4/6] 部署 Claw 项目文件...${NC}"
echo "--------------------------------"
if [ -d "./dist" ]; then
  cp -r ./dist/* /var/www/claw/
  echo "✅ 已从 ./dist/ 复制 Claw 文件到 /var/www/claw/"
else
  echo -e "${YELLOW}⚠️  当前目录未找到 dist/ 文件夹${NC}"
  echo "   请稍后手动上传构建文件。上传命令（在本地电脑执行）："
  echo "   scp -r dist/* root@47.98.204.143:/var/www/claw/"
fi

echo ""
echo -e "${GREEN}[5/6] 配置 Nginx...${NC}"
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
chown -R www-data:www-data /var/www/claw
chmod -R 755 /var/www/main-site
chmod -R 755 /var/www/claw

# 测试配置
echo "🔍 测试 Nginx 配置..."
nginx -t

echo ""
echo -e "${GREEN}[6/6] 启动 Nginx...${NC}"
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
echo "   http://47.98.204.143/          → 个人主站"
echo "   http://47.98.204.143/claw/     → Claw 互动教育游戏平台"
echo ""
echo -e "${CYAN}📌 备案完成后：${NC}"
echo ""
echo "   https://runpingzhai.top/       → 个人主站"
echo "   https://runpingzhai.top/claw/  → Claw 互动教育游戏平台"
echo ""
echo -e "${CYAN}📌 下一步操作：${NC}"
echo ""
echo "  1. 🌐 现在就打开浏览器访问: http://47.98.204.143/"
echo "  2. 🎮 访问 Claw: http://47.98.204.143/claw/"
echo ""
echo "  3. 📂 如果还没有上传 Claw 构建文件，在你的电脑上执行："
echo "     cd ~/CodeBuddy/Claw"
echo "     npm run build"
echo "     scp -r dist/* root@47.98.204.143:/var/www/claw/"
echo ""
echo "  4. 📌 去阿里云备案中心提交备案: https://beian.aliyun.com/"
echo ""
echo "  5. 🔒 备案通过后，申请 SSL 证书："
echo "     apt install -y certbot python3-certbot-nginx"
echo "     certbot --nginx -d runpingzhai.top -d www.runpingzhai.top"
echo ""
echo "  6. 🔄 以后更新 Claw 只需在本地电脑执行："
echo "     npm run build && scp -r dist/* root@47.98.204.143:/var/www/claw/"
echo ""
