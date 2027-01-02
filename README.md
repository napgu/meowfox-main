# 喵狐 AI · MeowFox

静态产品门户。运行 `python3 -m http.server 8000 --bind 127.0.0.1`，在浏览器打开 [本地预览](http://127.0.0.1:8000/)。无需安装依赖或构建，也可以直接打开 `index.html`。

## Cloudflare Workers 预览

Cloudflare 在 PR 分支运行 `npx wrangler preview`。`wrangler.jsonc` 中的 `previews` 空对象启用预览，静态资源目录保留在顶层 `assets.directory`。Wrangler 将首页、样式、脚本、站标和 `assets/` 复制到 `dist/`，只发布这个目录。

在仓库根目录运行 `npx wrangler@4 deploy --dry-run` 可在本地检查打包，无需发布。实际预览结果以 PR 上的 `Workers Builds: meowfox-main` 为准。

## 页面维护

- `index.html` 包含首屏、喵湖三阁、小课堂、关于喵狐、故事集与画廊的结构。修改外部地址时同步更新三阁服务与「开始使用」弹窗。站内锚点继续使用 `#home`、`#services`、`#guides`、`#about`。
- `page.js` 中的 `examples` 管理四类可编辑示例，`paintings` 和 `stories` 管理原画和故事。练习内容仅留在当前页面。晴空与星夜、动态特效偏好沿用原有本机存储键。音乐由用户手动播放。
- `style.css` 管理主题、排版与响应式断点。`assets/pavilions.webp` 从上到下依次为吾水阁、百川阁、千潭阁。每幅均含 Q 版喵狐。三阁服务、故事集和原画欣赏共用这组图，平板卡片与宽屏故事集按每幅中喵狐所在的位置调整取景。`assets/echo.webp` 用于湖面互动与故事集。原画和字体许可文件保留在 `assets/` 中。
- 原画与故事集支持键盘左右键切换，Esc 关闭。原画也支持触屏横滑。减少动态效果时，湖面直接显示「喵湖」。
