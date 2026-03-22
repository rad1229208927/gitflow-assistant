# GitFlow Assistant

🚀 Git 工作流自动化助手 - 让 Git 操作更高效、更规范

## 功能特性

- ✨ **自动创建功能分支** - 一键创建 feat/fix/hotfix 分支
- 📝 **智能提交信息生成** - 支持 Conventional Commits 规范
- 📋 **PR 模板自动生成** - 基于提交历史自动生成 PR 描述
- 📜 **变更日志自动生成** - 自动生成格式化的 CHANGELOG
- 🏷️ **版本标签管理** - 完整的语义化版本管理

## 安装

```bash
# 克隆项目
git clone https://github.com/rad1229208927/gitflow-assistant.git
cd gitflow-assistant

# 安装依赖
npm install

# 构建项目
npm run build

# 全局安装（可选）
npm link
```

## 快速开始

### 创建分支

```bash
# 创建功能分支
gitflow-assistant branch my-feature

# 创建修复分支
gitflow-assistant branch bug-fix -t fix

# 创建热修复分支
gitflow-assistant branch urgent-fix -t hotfix

# 查看所有分支
gitflow-assistant branches
```

### 提交代码

```bash
# 标准提交
gitflow-assistant commit feat "add user authentication" -s auth -b "Implemented JWT-based auth"

# 快速提交（自动暂存）
gitflow-assistant quick feat "add login page"

# 建议提交类型
gitflow-assistant suggest

# 查看提交历史
gitflow-assistant log -n 20
```

### 生成 PR

```bash
# 生成 PR 模板
gitflow-assistant pr feat/my-feature -b main

# 保存 PR 模板到文件
gitflow-assistant pr feat/my-feature --save
```

### 变更日志

```bash
# 生成变更日志
gitflow-assistant changelog

# 从指定标签生成
gitflow-assistant changelog -f v1.0.0 -t v1.1.0

# 保存到 CHANGELOG.md
gitflow-assistant changelog --save
```

### 版本管理

```bash
# 查看当前版本
gitflow-assistant version

# 升级版本
gitflow-assistant bump patch      # 0.0.1
gitflow-assistant bump minor      # 0.1.0
gitflow-assistant bump major      # 1.0.0
gitflow-assistant bump prerelease # 1.0.0-beta.1

# 发布新版本
gitflow-assistant release minor

# 查看所有标签
gitflow-assistant tags
```

### 其他命令

```bash
# 查看仓库状态
gitflow-assistant status

# 查看帮助
gitflow-assistant --help
```

## Conventional Commits 规范

支持的提交类型：

- `feat` - 新功能
- `fix` - 修复 bug
- `docs` - 文档更新
- `style` - 代码格式（不影响代码运行）
- `refactor` - 代码重构
- `test` - 测试相关
- `chore` - 构建过程或辅助工具变动
- `perf` - 性能优化
- `ci` - CI 配置
- `build` - 构建系统
- `revert` - 回滚

示例：
```
feat(auth): add JWT authentication

Implemented JWT-based authentication system with refresh tokens.

Closes #123
```

## 配置文件示例

创建 `.gitflowrc` 文件（可选）：

```json
{
  "defaultBranch": "main",
  "branchPrefix": {
    "feature": "feat",
    "bugfix": "fix",
    "hotfix": "hotfix"
  },
  "changelog": {
    "file": "CHANGELOG.md",
    "sections": ["feat", "fix", "docs", "refactor", "perf"]
  },
  "pr": {
    "template": ".github/PULL_REQUEST_TEMPLATE.md",
    "autoLink": true
  }
}
```

## 开发

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 测试
npm test
```

## 示例工作流

```bash
# 1. 创建新功能分支
gitflow-assistant branch user-auth

# 2. 开发功能并提交
git add .
gitflow-assistant commit feat "add user authentication" -s auth

# 3. 继续开发
gitflow-assistant quick fix "resolve token expiration bug"

# 4. 生成 PR
gitflow-assistant pr feat/user-auth --save

# 5. 合并后生成变更日志
gitflow-assistant changelog --save

# 6. 发布新版本
gitflow-assistant release minor
```

## 许可证

ISC

## 贡献

欢迎提交 Issue 和 Pull Request！

---

**Made with ❤️ by GitFlow Assistant Team**
