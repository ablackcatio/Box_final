# Git 推送指南

## 当前状态

✅ **代码已提交到本地仓库**
- 提交信息：`feat: implement card memory system, optimize markdown rendering, add chat history reset on login`
- 包含 14 个文件的更改

## 推送到 GitHub

### 方法一：使用 HTTPS（需要认证）

```bash
cd "人生飞轮"
git push origin main
```

如果提示需要认证，可以使用：
- Personal Access Token（推荐）
- GitHub CLI

### 方法二：使用 SSH

1. 配置 SSH 密钥（如果还没有）：
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
```

2. 将公钥添加到 GitHub：Settings → SSH and GPG keys → New SSH key

3. 更改远程仓库 URL：
```bash
git remote set-url origin git@github.com:ablackcatio/Flywheel.git
git push origin main
```

### 方法三：使用 GitHub CLI

```bash
gh auth login
cd "人生飞轮"
git push origin main
```

## 如果遇到网络问题

1. **检查网络连接**：确保可以访问 github.com
2. **使用代理**（如果需要）：
```bash
git config --global http.proxy http://proxy.example.com:8080
git config --global https.proxy https://proxy.example.com:8080
```

3. **使用 SSH 代替 HTTPS**（通常更稳定）

## 验证推送

推送成功后，访问 https://github.com/ablackcatio/Flywheel 查看代码是否已更新。

