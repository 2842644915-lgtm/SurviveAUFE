# SurviveAUFE · 安徽财经大学生存指南

> **更适合安财学子的生存指南。**  
> 诚信博学 · 知行统一 | Welcome to AUFE. 开源共建。

SurviveAUFE 是一个面向安徽财经大学（Anhui University of Finance and Economics, AUFE）新生与在校生的开源经验指南项目，覆盖入学报到、课程学习、竞赛科研、经管与跨界发展路线、保研考研、考证备考、校园生活与社团组织等内容。

- 在线阅读：[https://b1ue13e.github.io/SurviveAUFE/](https://b1ue13e.github.io/SurviveAUFE/)
- 代码仓库：[https://github.com/b1ue13e/SurviveAUFE](https://github.com/b1ue13e/SurviveAUFE)

## 本地开发与预览

建议使用 Node.js 22+ 与 pnpm：

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器
pnpm dev

# 构建静态站点（输出至 docs/.vitepress/dist）
pnpm build

# 本地预览构建产物
pnpm preview
```

## 开启 Giscus 评论

站点内置零外部 npm 依赖的 [Giscus](https://giscus.app/zh-CN) 评论组件，默认处于关闭状态以便开箱即用：

1. 在 GitHub 仓库开启 Discussions，并安装 Giscus App。
2. 前往 [giscus.app](https://giscus.app/zh-CN) 获取 `repoId` 与 `categoryId`。
3. 编辑 `docs/.vitepress/giscus.config.ts`，填入 `repo`、`repoId`、`category`、`categoryId`，并将 `enabled` 设为 `true`。

## GitHub Pages 部署

仓库已内置 `.github/workflows/deploy.yml`：

1. 在 GitHub 仓库进入 **Settings → Pages**，将 **Source** 设置为 **GitHub Actions**。
2. 推送代码到 `main` 分支（或手动触发 `Deploy VitePress site to Pages` 工作流），Actions 将自动使用 Node 22 与 pnpm 构建 `docs/.vitepress/dist` 并发布。
3. 如使用非根路径子目录仓库名（而非 `<username>.github.io` 根域名），请同步调整 `docs/.vitepress/config.mts` 中的 `base` 字段。

## 参与贡献（Pull Request）

欢迎安财各校区、各学院的同学和校友共同完善本指南：

1. Fork 本仓库并创建新分支（例如 `docs/update-canteen`）。
2. 在 `docs/` 对应目录下修改或新增 Markdown 文档（请保持 UTF-8 无 BOM 编码，内部链接不带 `.md` 后缀）。
3. 本地运行 `pnpm dev` 或 `pnpm build` 确认无死链与构建报错。
4. 提交清晰的 Commit 并发起 Pull Request。

更详细的写作规范与征集方向，请参阅站内「[贡献指南](./docs/前言/贡献指南.md)」与「[征集](./docs/前言/征集.md)」。

## 致敬

本项目在结构编排与开源协作理念上深受 [SurviveXJTU](https://github.com/SurviveXJTU/SurviveXJTU.github.io) 以及高校开源生存指南社区（如 SurviveSJTU、USTC-CS-Guide 等）的启发，在此向先行者与所有愿意把经验留给后来者的高校学子致敬。

## License

[MIT License](./LICENSE) © 2026 SurviveAUFE Contributors
