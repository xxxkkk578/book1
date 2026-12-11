# 近代数学基础 · 习题复习册

[在线阅读](https://xxxkkk578.github.io/book1/) · [本地入口](docs/index.html) · [数学依据](docs/foundations.html) · [下载 EPUB](https://github.com/xxxkkk578/book1/releases/latest/download/book1.epub)

本册收录 12 个重点作业单元和 4 项考点补练。题页可展开解答，并可直接跳转到「数学依据」中对应的小节。作业编号按「第几次作业-第几题」标记，例如 `1-3` 是第一次作业第三题。数学公式随静态网页预排版，字体随站点发布。

## 本地阅读与更新

用浏览器打开 `docs/index.html` 即可阅读。修改 `content/` 中相应的 Markdown 文件后，用 Node.js 22 或更新版本重新生成网页。

```sh
npm ci
npm run build
```

每道题的文件名以两位单元号开头，例如 `01-example.md`。一级标题后填写 `来源：`，可添加 `作业编号：` 和 `考点：`。正文依次写 `## 题目`、`## 解答`、`## 数学依据` 三个二级标题。行内公式用 `$...$`，独立公式用 `$$...$$` 或在两行 `$$` 之间书写。

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。更新后把 Markdown 源文件和重新生成的 `docs/` 都提交到仓库。

## EPUB 版

运行 `npm run build:epub` 生成 `dist/book1.epub`。书内目录分为「习题与解答」和「数学依据」，两部分按题互链。公式采用书内嵌入的矢量图，可离线显示。
