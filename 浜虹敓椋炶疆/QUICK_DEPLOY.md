# 快速部署指南

## 🚀 5分钟部署到 Vercel

### 步骤 1: 准备代码

```bash
# 确保在项目根目录
cd 人生飞轮

# 检查构建是否成功
npm run build
```

### 步骤 2: 推送到 GitHub

```bash
# 初始化 Git（如果还没有）
git init
git add .
git commit -m "Ready for deployment"

# 创建 GitHub 仓库后
git remote add origin https://github.com/your-username/your-repo.git
git push -u origin main
```

### 步骤 3: 部署到 Vercel

1. **访问 Vercel**
   - 打开 [https://vercel.com](https://vercel.com)
   - 使用 GitHub 账号登录

2. **导入项目**
   - 点击 "Add New Project"
   - 选择你的 GitHub 仓库
   - 点击 "Import"

3. **配置项目**
   - Framework Preset: Next.js（自动检测）
   - Root Directory: `人生飞轮`（如果项目在子目录）
   - Build Command: `npm run build`（默认）
   - Output Directory: `.next`（默认）

4. **添加环境变量**
   - 在 "Environment Variables" 部分
   - 添加：`ZHIPU_API_KEY` = `你的智谱AI密钥`
   - 点击 "Add"

5. **部署**
   - 点击 "Deploy" 按钮
   - 等待 2-3 分钟完成部署

### 步骤 4: 获取访问链接

部署完成后，你会看到：
- **生产环境 URL**: `https://your-project.vercel.app`
- **预览 URL**: `https://your-project-git-main.vercel.app`

### 步骤 5: 测试部署

1. 访问生产环境 URL
2. 填写用户信息
3. 进入 3D 场景
4. 点击卡片测试对话功能

---

## ⚠️ 重要提示

### 环境变量

**必须配置** `ZHIPU_API_KEY`，否则 AI 对话功能无法使用。

获取智谱AI密钥：
1. 访问 [https://open.bigmodel.cn](https://open.bigmodel.cn)
2. 注册/登录账号
3. 创建 API Key
4. 复制密钥到 Vercel 环境变量

### 数据存储

⚠️ **注意**：Vercel 使用无服务器架构，每次部署时文件系统会被重置。

**当前实现**：用户数据存储在 `data/users/` 目录（仅适用于开发环境）

**生产环境建议**：
- 使用数据库（MongoDB Atlas、Supabase、PlanetScale）
- 或使用 Vercel KV / Upstash 等存储服务

---

## 🔧 其他部署平台

### Netlify

1. 访问 [netlify.com](https://netlify.com)
2. 连接 GitHub 仓库
3. 构建设置：
   - Build command: `cd 人生飞轮 && npm run build`
   - Publish directory: `人生飞轮/.next`
4. 添加环境变量 `ZHIPU_API_KEY`

### Railway

1. 访问 [railway.app](https://railway.app)
2. 从 GitHub 导入
3. 添加环境变量 `ZHIPU_API_KEY`
4. Railway 自动检测 Next.js 并部署

---

## 📝 部署检查清单

- [ ] 代码已推送到 GitHub
- [ ] 本地构建成功：`npm run build`
- [ ] 已配置 `ZHIPU_API_KEY` 环境变量
- [ ] 已测试部署后的应用功能
- [ ] 已检查控制台无错误

---

## 🆘 常见问题

### 构建失败
- 检查 Node.js 版本（需要 >= 18.0.0）
- 查看构建日志中的错误信息

### API 调用失败
- 检查环境变量是否正确配置
- 检查 API Key 是否有效

### 静态资源 404
- 确保 `public/` 目录下的文件已提交到 Git

---

## 📞 需要帮助？

查看详细部署文档：[DEPLOY.md](./DEPLOY.md)

