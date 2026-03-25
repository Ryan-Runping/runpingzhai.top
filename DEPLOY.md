# 趣课堂 - 阿里云服务器部署指南

> 本指南帮助你将「趣课堂」从 Vercel 迁移到阿里云服务器，让国内用户可以正常访问。

---

## 📋 前置条件

- ✅ 已有阿里云域名
- ⬜ 阿里云 ECS 或轻量应用服务器（下面教你买）

---

## 第一步：购买阿里云服务器

### 1.1 打开阿里云

访问 [阿里云轻量应用服务器](https://www.aliyun.com/product/swas)

### 1.2 选择配置

| 配置项 | 推荐选择 |
|--------|---------|
| **地域** | 选离你近的（华东1-杭州 或 华北2-北京） |
| **镜像** | Ubuntu 22.04（推荐）或 CentOS 8 |
| **套餐** | 2核2G 起步即可（最便宜的就行） |
| **购买时长** | 1年（新人优惠最划算） |

### 1.3 完成支付

记下你的服务器 **公网 IP 地址**（形如 `47.xxx.xxx.xxx`）。

---

## 第二步：连接服务器

### 2.1 设置 root 密码

在阿里云控制台 → 轻量应用服务器 → 远程连接 → 设置密码

### 2.2 SSH 连接

在你的电脑终端（Terminal）执行：

```bash
ssh root@你的服务器IP
```

输入密码即可登录。如果提示指纹确认，输入 `yes`。

> 💡 也可以使用阿里云控制台自带的「远程连接」网页终端，不需要任何配置。

---

## 第三步：部署网站

### 方法 A：一键部署脚本（推荐）

**在你的电脑上**，先构建项目并上传到服务器：

```bash
# 1. 进入项目目录
cd /你的项目路径/Claw

# 2. 构建项目
npm run build

# 3. 上传所有文件（包括部署脚本和 nginx 配置）到服务器
scp -r dist deploy.sh nginx.conf root@你的服务器IP:/tmp/fun-class/
```

**然后在服务器上**执行：

```bash
# 4. 登录服务器
ssh root@你的服务器IP

# 5. 进入上传的目录
cd /tmp/fun-class

# 6. 运行部署脚本
bash deploy.sh
```

脚本会自动完成：安装 Nginx → 创建目录 → 复制文件 → 配置站点 → 启动服务。

### 方法 B：手动部署（了解每一步）

```bash
# 1. 更新系统
apt update -y && apt upgrade -y

# 2. 安装 Nginx
apt install -y nginx

# 3. 创建网站目录
mkdir -p /var/www/fun-class

# 4. 从你的电脑上传构建文件（在你的电脑上执行）
# scp -r dist/* root@你的服务器IP:/var/www/fun-class/

# 5. 上传 Nginx 配置（在你的电脑上执行）
# scp nginx.conf root@你的服务器IP:/etc/nginx/sites-available/fun-class.conf

# 6. 在服务器上启用站点
ln -s /etc/nginx/sites-available/fun-class.conf /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# 7. 测试并重启 Nginx
nginx -t
systemctl restart nginx
```

---

## 第四步：验证部署

打开浏览器，访问：

```
http://你的服务器IP
```

如果看到趣课堂的页面，说明部署成功！🎉

> ⚠️ 此时只能用 IP 访问，因为域名还没有备案和解析。

---

## 第五步：ICP 备案

这一步是国内服务器必须的，不备案不能用域名访问。

### 5.1 进入备案系统

访问 [阿里云备案中心](https://beian.aliyun.com/)

### 5.2 备案流程

```
填写主体信息（个人/企业）
        ↓
填写网站信息（域名、网站名称）
        ↓
上传身份证/营业执照照片
        ↓
阿里云初审（1-2 天）
        ↓
提交管局审核（5-20 个工作日）
        ↓
备案通过 ✅
```

### 5.3 备案注意事项

| 项目 | 说明 |
|------|------|
| **网站名称** | 不能用"趣课堂"这种商业名，个人备案建议用"XX的学习笔记"之类 |
| **费用** | 免费 |
| **时间** | 通常 7-15 个工作日 |
| **备案期间** | 可以用 IP 正常访问，不影响测试 |

---

## 第六步：绑定域名（备案通过后）

### 6.1 添加 DNS 解析

在阿里云控制台 → 域名 → 解析设置 → 添加记录：

| 记录类型 | 主机记录 | 记录值 | 说明 |
|---------|---------|--------|------|
| A | `class` | `你的服务器IP` | 访问 class.yourname.com |
| A | `@` | `你的服务器IP` | 访问 yourname.com（可选） |

### 6.2 修改 Nginx 配置

```bash
# 编辑配置文件
nano /etc/nginx/sites-available/fun-class.conf
```

将 `server_name _;` 改为你的域名：

```nginx
server_name class.yourname.com;
```

重启 Nginx：

```bash
nginx -t && systemctl restart nginx
```

### 6.3 申请 SSL 证书（HTTPS）

```bash
# 安装 Certbot
apt install -y certbot python3-certbot-nginx

# 自动申请并配置 SSL（替换为你的域名）
certbot --nginx -d class.yourname.com

# 测试自动续期
certbot renew --dry-run
```

完成后，访问 `https://class.yourname.com` 就可以了！

---

## 📦 日常更新网站

以后每次修改代码后，只需要在你的电脑上执行两条命令：

```bash
# 1. 构建
npm run build

# 2. 上传（替换 IP 或域名）
scp -r dist/* root@你的服务器IP:/var/www/fun-class/
```

不需要重启服务器，不需要重启 Nginx，上传完就生效。

---

## 🔧 常用维护命令

```bash
# 查看 Nginx 状态
systemctl status nginx

# 重启 Nginx
systemctl restart nginx

# 查看访问日志
tail -f /var/log/nginx/fun-class.access.log

# 查看错误日志
tail -f /var/log/nginx/fun-class.error.log

# 查看服务器磁盘空间
df -h

# 查看内存使用
free -h
```

---

## 🌐 添加更多网站

在同一台服务器上添加新网站，只需要 3 步：

```bash
# 1. 创建新网站目录
mkdir -p /var/www/new-site

# 2. 创建新的 Nginx 配置
nano /etc/nginx/sites-available/new-site.conf
# 内容参考 fun-class.conf，修改 server_name 和 root 即可

# 3. 启用并重启
ln -s /etc/nginx/sites-available/new-site.conf /etc/nginx/sites-enabled/
nginx -t && systemctl restart nginx
```

---

## ❓ 常见问题

### Q: 访问 IP 显示 Nginx 欢迎页而不是我的网站？
**A:** 确保删除了默认站点配置：`rm /etc/nginx/sites-enabled/default && systemctl restart nginx`

### Q: 页面显示 403 Forbidden？
**A:** 检查文件权限：`chmod -R 755 /var/www/fun-class`

### Q: 页面刷新后显示 404？
**A:** 确认 Nginx 配置中有 `try_files $uri $uri/ /index.html;`（SPA 路由支持）

### Q: 如何查看网站是否正常运行？
**A:** 执行 `curl -I http://localhost`，应该返回 `HTTP/1.1 200 OK`

---

## 📊 整体架构图

```
用户浏览器
    │
    ▼
阿里云服务器（你的 ECS/轻量）
    │
    ▼
Nginx（监听 80/443 端口）
    │
    ├── class.yourname.com → /var/www/fun-class/
    ├── blog.yourname.com  → /var/www/blog/（未来）
    └── app.yourname.com   → /var/www/app/（未来）
```

---

*最后更新: 2026-03-23*
