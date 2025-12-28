# 部署指南

## 部署方案

本项目支持多种部署方式，推荐使用 **Vercel**（Next.js官方平台，最简单快捷）。

---

## 方案一：Vercel 部署（推荐）

### 优点
- ✅ Next.js 官方平台，零配置
- ✅ 自动 HTTPS
- ✅ 全球 CDN 加速
- ✅ 自动部署（Git 推送即部署）
- ✅ 免费额度充足

### 部署步骤

#### 1. 准备代码仓库

确保代码已推送到 GitHub/GitLab/Bitbucket：

```bash
cd 人生飞轮
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

#### 2. 登录 Vercel

1. 访问 [https://vercel.com](https://vercel.com)
2. 使用 GitHub 账号登录
3. 点击 "Add New Project"

#### 3. 导入项目

1. 选择你的代码仓库
2. Vercel 会自动检测 Next.js 项目
3. 配置项目设置：
   - **Framework Preset**: Next.js（自动检测）
   - **Root Directory**: `人生飞轮`（如果项目在子目录）
   - **Build Command**: `npm run build`（默认）
   - **Output Directory**: `.next`（默认）

#### 4. 配置环境变量

在 "Environment Variables" 部分添加：

```
ZHIPU_API_KEY = your-zhipu-api-key-here
```

⚠️ **重要**：将 `your-zhipu-api-key-here` 替换为你的实际智谱AI API密钥

#### 5. 部署

点击 "Deploy" 按钮，等待部署完成（通常 2-3 分钟）

#### 6. 访问应用

部署完成后，Vercel 会提供一个 URL，例如：
```
https://your-project-name.vercel.app
```

#### 7. 配置自定义域名（可选）

1. 在项目设置中进入 "Domains"
2. 添加你的域名
3. 按照提示配置 DNS 记录

---

## 方案二：其他平台部署

### Netlify

1. 访问 [https://netlify.com](https://netlify.com)
2. 连接 GitHub 仓库
3. 构建设置：
   - **Build command**: `cd 人生飞轮 && npm run build`
   - **Publish directory**: `人生飞轮/.next`
4. 添加环境变量 `ZHIPU_API_KEY`

### Railway

1. 访问 [https://railway.app](https://railway.app)
2. 从 GitHub 导入项目
3. 添加环境变量 `ZHIPU_API_KEY`
4. Railway 会自动检测 Next.js 并部署

### 自建服务器（VPS）

#### 使用 PM2 部署

```bash
# 1. 安装 Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. 安装 PM2
sudo npm install -g pm2

# 3. 克隆项目
git clone <your-repo-url>
cd 人生飞轮

# 4. 安装依赖
npm install

# 5. 创建环境变量文件
echo "ZHIPU_API_KEY=your-api-key" > .env.local

# 6. 构建项目
npm run build

# 7. 使用 PM2 启动
pm2 start npm --name "flywheel" -- start

# 8. 设置开机自启
pm2 startup
pm2 save

# 9. 配置 Nginx 反向代理（可选）
sudo apt install nginx
# 编辑 /etc/nginx/sites-available/default
# 添加反向代理配置指向 localhost:3000
```

---

## 重要注意事项

### 1. 环境变量

⚠️ **必须配置** `ZHIPU_API_KEY`，否则 AI 对话功能无法使用。

### 2. 数据存储

- 用户数据存储在 `data/users/` 目录
- **Vercel/Netlify 等无服务器平台**：数据在每次部署时会被重置
  - 建议：生产环境使用数据库（MongoDB、PostgreSQL等）
  - 或使用 Vercel KV / Upstash 等存储服务

### 3. 文件系统限制

- Vercel 等平台使用只读文件系统
- 需要修改代码使用数据库或云存储来保存用户数据

### 4. 静态资源

- `public/` 目录下的文件会自动部署
- 确保所有照片文件都已提交到 Git

---

## 生产环境优化建议

### 1. 使用数据库存储用户数据

修改 `app/api/users/save/route.ts` 和 `app/api/users/get/route.ts`，使用数据库替代文件系统。

推荐数据库：
- **MongoDB Atlas**（免费层可用）
- **Supabase**（PostgreSQL，免费层可用）
- **PlanetScale**（MySQL，免费层可用）

### 2. 添加错误监控

- 使用 Sentry 监控错误
- 使用 Vercel Analytics 监控性能

### 3. 优化图片加载

- 使用 Next.js Image 组件优化图片
- 考虑使用 CDN 存储图片

---

## 快速部署检查清单

- [ ] 代码已推送到 Git 仓库
- [ ] 已配置 `ZHIPU_API_KEY` 环境变量
- [ ] 已测试本地构建：`npm run build`
- [ ] 已检查所有静态资源（照片）是否在 `public/` 目录
- [ ] 已确认 API 路由正常工作
- [ ] 已测试用户数据保存和读取功能

---

## 部署后测试

1. 访问部署的 URL
2. 填写用户信息（登录页面）
3. 进入 3D 场景
4. 点击卡片并测试对话功能
5. 检查控制台是否有错误

---

## 故障排查

### 构建失败
- 检查 Node.js 版本（需要 >= 18.0.0）
- 检查依赖是否正确安装
- 查看构建日志中的错误信息

### API 调用失败
- 检查环境变量是否正确配置
- 检查 API Key 是否有效
- 查看服务器日志

### 静态资源404
- 确保 `public/` 目录下的文件已提交到 Git
- 检查文件路径是否正确

---

## 技术支持

如有问题，请检查：
1. Vercel 部署日志
2. 浏览器控制台错误
3. 服务器日志

