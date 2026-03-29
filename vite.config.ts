import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'
import http from 'http'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'dev-multi-site',
      configureServer(server) {
        // 在 Vite 内部中间件之前运行
        server.middlewares.use((req, res, next) => {
          const url = req.url || ''

          // 把 /classgame（无斜杠）rewrite 为 /classgame/
          if (url === '/classgame') {
            req.url = '/classgame/'
            return next()
          }

          // 代理 /health 开头的请求到 health-vault dev server（端口 5174）
          if (url.startsWith('/health')) {
            const proxyReq = http.request(
              {
                hostname: 'localhost',
                port: 5174,
                path: req.url,
                method: req.method,
                headers: req.headers,
              },
              (proxyRes) => {
                res.writeHead(proxyRes.statusCode || 200, proxyRes.headers)
                proxyRes.pipe(res, { end: true })
              },
            )
            proxyReq.on('error', () => {
              // health-vault dev server 未运行时 fallback：serve dist
              const distPath = path.resolve(__dirname, 'health-vault/dist')
              const relativePath = url === '/health' || url === '/health/'
                ? 'index.html'
                : url.replace(/^\/health/, '').replace(/\.\./g, '')
              const filePath = path.join(distPath, relativePath)
              // Ensure resolved path stays within distPath
              const resolvedPath = path.resolve(filePath)
              if (!resolvedPath.startsWith(distPath)) {
                res.statusCode = 403
                res.end('Forbidden')
                return
              }
              if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isFile()) {
                const ext = path.extname(resolvedPath)
                const mimeTypes: Record<string, string> = {
                  '.html': 'text/html', '.js': 'application/javascript',
                  '.css': 'text/css', '.svg': 'image/svg+xml',
                  '.png': 'image/png', '.json': 'application/json',
                }
                res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream')
                res.end(fs.readFileSync(resolvedPath))
              } else {
                // SPA fallback
                const indexPath = path.join(distPath, 'index.html')
                if (fs.existsSync(indexPath)) {
                  res.setHeader('Content-Type', 'text/html')
                  res.end(fs.readFileSync(indexPath))
                } else {
                  next()
                }
              }
            })
            req.pipe(proxyReq, { end: true })
            return
          }

          // 根路径 / 返回个人主站 index.html（模拟生产环境 nginx 行为）
          if (url === '/' || url === '/index.html') {
            const mainSitePath = path.resolve(__dirname, 'main-site/index.html')
            if (fs.existsSync(mainSitePath)) {
              res.setHeader('Content-Type', 'text/html')
              res.end(fs.readFileSync(mainSitePath, 'utf-8'))
              return
            }
          }

          next()
        })
      },
    },
  ],
  base: '/classgame/',
  server: {
    proxy: {
      // 开发模式下，/api 请求代理到后端
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
