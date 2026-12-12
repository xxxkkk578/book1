# 近代数学基础 · 习题复习册

[在线阅读](https://xxxkkk578.github.io/book1/) · [本地入口](docs/index.html) · [数学依据](docs/foundations.html) · [下载 EPUB](https://github.com/xxxkkk578/book1/releases/latest/download/book1.epub)

本册收录 12 个重点作业单元、6 项考点补练和 2025—2026 学年第 1 学期期末试卷的 7 道原题。可从[本次六题复习目录](docs/index.html#review)直达练习与对应的定义、定理、公理，也可按[原卷顺序](docs/index.html#past)自测。原卷第 7 题为选读。每道题都附有可展开的解答和数学依据链接。

作业编号按「第几次作业-第几题」标记，例如 `1-3` 是第一次作业第三题。往年题的题号和分值沿用原卷，「本次对应」按本次课堂记录标注。数学公式随静态网页预排版，字体随站点发布。

## 本地阅读与更新

用浏览器打开 `docs/index.html` 即可阅读。修改 `content/` 中相应的 Markdown 文件后，用 Node.js 22 或更新版本重新生成网页。

```sh
npm ci
npm run build
```

每道题的文件名以连续的两位单元号开头，例如 `01-example.md`。一级标题后填写 `来源：` 和 `考点：`。重点作业另填 `作业编号：`，往年原题另填 `原卷题号：`，其余归入补练。正文依次写 `## 题目`、`## 解答`、`## 数学依据` 三个二级标题。行内公式用 `$...$`，独立公式用 `$$...$$` 或在两行 `$$` 之间书写。

网页和 EPUB 共用 `content/review.json` 中的复习目录。`practice` 中的 `"20"` 指第 20 单元，`theory` 中的 `"13-5"` 指第 13 单元「数学依据」内第 5 个三级标题。调整小节顺序时同步核对目录。

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。更新后把 Markdown 源文件和重新生成的 `docs/` 都提交到仓库。

## EPUB 版

运行 `npm run build:epub` 生成 `dist/book1.epub`。书内目录含「按题号复习」「习题与解答」和「数学依据」。公式采用书内嵌入的矢量图，可离线显示。
