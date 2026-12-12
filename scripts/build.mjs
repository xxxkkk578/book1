import { copyFile, cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tex } from "@mdit/plugin-tex";
import katex from "katex";
import MarkdownIt from "markdown-it";
import { bookTitle, displayNumber, groups, pastPaper, readBook, renderReview, renderSummary } from "./book-content.mjs";
import { buildTests } from "./build-tests.mjs";
import { readStatements, renderNote } from "./statements.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const repository = "https://github.com/xxxkkk578/book1";

const markdown = new MarkdownIt().use(tex, {
  delimiters: "all",
  render(formula, displayMode, { filename } = {}) {
    let rendered;
    try {
      rendered = katex.renderToString(formula, {
        displayMode,
        output: "htmlAndMathml",
        throwOnError: true,
      });
    } catch (error) {
      throw new Error(`${filename ?? "公式"} 中的排版错误：${error.message}`, { cause: error });
    }
    return displayMode ? `<div class="math-scroll">${rendered}</div>` : rendered;
  },
});

const escape = markdown.utils.escapeHtml;
const part = (exercise, key) => markdown.render(exercise.sections[key], exercise);
const inline = (exercise, value) => markdown.renderInline(value, exercise);
const titleOf = (exercise) => inline(exercise, exercise.title);
const foundationId = (exercise) => `exercise-${exercise.number}`;
const numberedTitle = (exercise) =>
  `<span class="section-code">${displayNumber(exercise)}</span> ${titleOf(exercise)}`;

function page({ title, description, prefix, math = false, foundations = false, tests = false, content }) {
  const home = `${prefix}index.html`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f5ef">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)}</title>
  ${math ? `<link rel="stylesheet" href="${prefix}assets/katex/katex.min.css">` : ""}
  <link rel="stylesheet" href="${prefix}assets/book.css">${tests ? `
  <link rel="stylesheet" href="${prefix}assets/tests.css">
  <script defer src="${prefix}assets/tests.js"></script>` : ""}
  ${math ? `<script defer src="${prefix}assets/reading.js"></script>` : ""}
</head>
<body>
  <a class="skip" href="#main">跳到正文</a>
  <header class="masthead">
    <div class="frame masthead-inner">
      <a class="brand" href="${home}">${bookTitle}</a>
      <nav aria-label="全书导航">
        <a href="${home}#review">按题号复习</a>
        <a href="${home}#past">往年原题</a>
        <a href="${prefix}foundations.html"${foundations ? ' aria-current="page"' : ""}>数学依据</a>
        <a href="${prefix}tests/index.html"${tests ? ' aria-current="page"' : ""}>测试题</a>
      </nav>
    </div>
  </header>
  ${content}
  <footer class="frame footer">
    <a href="${home}">返回目录</a>
    <a href="${repository}">GitHub 仓库</a>
  </footer>
</body>
</html>
`;
}

function paperIndex(exercises) {
  const entries = pastPaper(exercises);
  return `<section class="directory directory-past" id="past" aria-labelledby="past-title">
    <div class="directory-heading">
      <h2 id="past-title">往年原题</h2>
      <span>${entries.length} 道题 · 共 100 分</span>
    </div>
    <p class="paper-note">2025—2026 学年第 1 学期 · 按原卷题号查阅</p>
    <ol class="catalog">
      ${entries.map((exercise) => `<li${exercise.group.id === "appendix" ? ' id="appendix"' : ""}>
        <a class="catalog-link" href="exercises/${exercise.number}.html">
          <span class="number">${escape(exercise.paperNumber)}</span>
          <span class="catalog-text">
            <strong>${titleOf(exercise)}</strong>
            <small>${inline(exercise, exercise.topic)}</small>
          </span>
          <span class="arrow" aria-hidden="true">↗</span>
        </a>
      </li>`).join("\n")}
    </ol>
  </section>`;
}

function indexPage({ exercises, summaries }) {
  return page({
    title: `${bookTitle} · 习题复习册`,
    description: "按六道考题复习近代数学基础，查阅往年原题、重点作业、考点补练和对应的数学依据。",
    prefix: "./",
    math: true,
    content: `<main class="frame index" id="main">
    <section class="hero" aria-labelledby="book-title">
      <div class="hero-copy">
        <p class="eyebrow">习题复习册</p>
        <h1 id="book-title">${bookTitle}</h1>
        <p>全书按本次考试的六道题编排。先独立作答，再展开解答。每章最后一节汇总本章用到的定义、公理和定理。</p>
        <div class="hero-actions">
          <a class="button" href="#review">按题号复习 <span aria-hidden="true">↓</span></a>
          <a class="text-link" href="exercises/${exercises[0].number}.html">从第一节开始 <span aria-hidden="true">→</span></a>
          <a class="text-link" href="tests/index.html">数学依据填空题 <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <div class="hero-plate" aria-hidden="true">
        <div class="plate-axis"></div>
        <div class="plate-shapes">
          <i></i><i></i><i></i><i></i><i></i><i></i>
        </div>
        <span class="plate-point"></span>
      </div>
    </section>
    <section class="review directory" id="review" aria-labelledby="review-title">
      <div class="directory-heading" id="homework">
        <h2 id="review-title"><span id="practice">按题号复习</span></h2>
        <a class="text-link" href="#past">往年原题 <span aria-hidden="true">↓</span></a>
      </div>
      ${renderReview(summaries, escape, (unit) => `exercises/${unit}.html`)}
    </section>
    ${paperIndex(exercises)}
  </main>`,
  });
}

function sidebar(entries, { current, foundations = false } = {}) {
  const label = foundations ? "数学依据目录" : "习题目录";
  const link = (entry) => {
    const href = !foundations ? `${entry.number}.html` : entry.topics
      ? `exercises/${entry.number}.html` : `#${foundationId(entry)}`;
    const badge = entry.paperNumber
      ? `<small class="past-badge">往年原题 · 第 ${escape(entry.paperNumber)} 题</small>` : "";
    return `<li${entry.topics ? ' class="summary-entry"' : ""}>
              <a href="${href}"${entry === current ? ' aria-current="page"' : ""}>
                <span class="number">${escape(displayNumber(entry))}</span><span>${titleOf(entry)}${badge}</span>
              </a>
            </li>`;
  };
  return `<aside class="exercise-sidebar">
    <details class="exercise-menu" open>
      <summary>浏览${label}</summary>
      <nav aria-label="${label}">
        ${groups.map((group) => `<div class="side-group">
          <p>${escape(group.name)}</p>
          <ol>
            ${entries.filter((entry) => entry.group === group).map(link).join("\n")}
          </ol>
        </div>`).join("\n")}
      </nav>
    </details>
  </aside>`;
}

function pagerLink(exercise, direction) {
  return exercise ? `<a class="pager-link" href="${exercise.number}.html">
    <span class="pager-label">${direction} · ${displayNumber(exercise)}</span>
    <span>${titleOf(exercise)}</span>
  </a>` : "";
}

function exerciseBody(exercise, summary) {
  const reference = exercise.assignment
    ? `作业 ${exercise.assignment} · ${exercise.reference}`
    : exercise.reference;
  const detailed = `../foundations.html#${foundationId(exercise)}`;
  const concepts = summary?.topics.flatMap(({ items }) => items.filter((item) => item.exercises.includes(exercise)));
  return `<header class="exercise-head">
          <h1 id="exercise-title">${numberedTitle(exercise)}</h1>
          <dl class="metadata">
            <div><dt>来源</dt><dd>${inline(exercise, reference)}</dd></div>
            ${exercise.topic ? `<div><dt>${exercise.paperNumber ? "本次对应" : "考点"}</dt><dd>${inline(exercise, exercise.topic)}</dd></div>` : ""}
          </dl>
        </header>
        <section class="question" id="question" aria-labelledby="question-title">
          <h2 id="question-title" class="section-name">题目</h2>
          <div class="prose">${part(exercise, "题目")}</div>
        </section>
        <details class="reading-section" id="solution">
          <summary><span class="section-name">解答</span><span class="toggle-mark" aria-hidden="true"></span></summary>
          <div class="prose">${part(exercise, "解答")}</div>
        </details>
        ${summary ? `<section class="reading-section exercise-theory" id="foundations">
          <div class="foundation-heading">
            <h2 class="section-name"><a href="${summary.number}.html"><span class="section-code">${summary.code}</span> ${summary.title} →</a></h2>
            <a class="foundation-backlink" href="${detailed}">查看本题的结论与条件</a>
          </div>
          <div class="concept-links">${concepts.map(({ id, title }) =>
            `<a href="${summary.number}.html#${id}">${escape(title)}</a>`).join(" ")}</div>
        </section>` : `<a class="reading-section foundation-link" id="foundations" href="${detailed}">
          <span class="section-name">查看本题的数学依据</span><span class="arrow" aria-hidden="true">→</span>
        </a>`}`;
}

function readingPage({ entries, summaries }, entry, index) {
  const pagerLinks = [
    pagerLink(entries[index - 1], "← 上一节"),
    pagerLink(entries[index + 1], "下一节 →"),
  ].filter(Boolean).join("\n        ");
  const pageTitle = `${displayNumber(entry)} ${entry.title}`;
  const body = entry.topics
    ? `<header class="exercise-head">
          <h1 id="exercise-title">${numberedTitle(entry)}</h1>
          <a class="text-link" href="../tests/${entry.code.split(".")[0]}-a.html">练习本章填空题 →</a>
        </header>
        ${renderSummary(entry, escape, (unit) => `${unit}.html`)}`
    : exerciseBody(entry, summaries.find((summary) => summary.group === entry.group));
  return page({
    title: `${pageTitle} · ${bookTitle}`,
    description: `${entry.group.name} · ${pageTitle}。${entry.topics ? "定义、公理、定理及对应练习。" : "含题目、解答和数学依据。"}`,
    prefix: "../",
    math: true,
    content: `<div class="frame reading-layout">
    ${sidebar(entries, { current: entry })}
    <main class="exercise" id="main">
      <nav class="breadcrumb" aria-label="当前位置">
        <a href="../index.html">目录</a>
        <span aria-hidden="true">/</span>
        <a href="../index.html#${entry.group.id}">${escape(entry.group.name)}</a>
      </nav>
      <article aria-labelledby="exercise-title">
        ${body}
      </article>
      <nav class="pager" aria-label="相邻小节">
        ${pagerLinks}
      </nav>
    </main>
  </div>`,
  });
}

function foundationsPage({ exercises, entries, summaries }, statements) {
  const sections = exercises.map((exercise, index) => {
    const id = foundationId(exercise);
    const heading = exercises[index - 1]?.group === exercise.group ? "" :
      `<p class="chapter-title" id="${exercise.group.id}">${escape(exercise.group.name)}</p>`;
    return `${heading}<section class="foundation-section" id="${id}" aria-labelledby="${id}-title">
        <div class="foundation-heading">
          <h2 id="${id}-title">${numberedTitle(exercise)}</h2>
          <a class="foundation-backlink" href="exercises/${exercise.number}.html">返回题目 <span aria-hidden="true">→</span></a>
        </div>
        ${exercise.notes.map((note) => renderNote(note, statements.get(note.key), markdown)).join("\n")}
      </section>`;
  }).join("\n      ");

  return page({
    title: `数学依据 · ${bookTitle}`,
    description: "按题查阅重点作业、考点补练和往年原题使用的定义、定理和公理。",
    prefix: "./",
    math: true,
    foundations: true,
    content: `<div class="frame reading-layout">
    ${sidebar(entries, { foundations: true })}
    <main class="exercise" id="main">
      <header class="exercise-head">
        <h1>数学依据</h1>
        <p>每条依据先列结论，再列适用条件。展开可查看原文与说明。</p>
        <ol class="catalog chapter-links">
          ${summaries.map(({ group }, i) => `<li>
            <a class="catalog-link" href="#${group.id}">
              <span class="number">${i + 1}</span><span>${escape(group.title)}</span><span aria-hidden="true">↓</span>
            </a>
          </li>`).join("\n")}
        </ol>
      </header>
      ${sections}
    </main>
  </div>`,
  });
}

async function copyAssets(output) {
  const assets = join(output, "assets");
  const dependency = join(root, "node_modules", "katex");
  const math = join(assets, "katex");
  const fonts = join(math, "fonts");
  await mkdir(fonts, { recursive: true });
  await Promise.all([
    cp(join(dependency, "dist", "fonts"), fonts, { recursive: true }),
    copyFile(join(dependency, "dist", "katex.min.css"), join(math, "katex.min.css")),
    copyFile(join(dependency, "LICENSE"), join(math, "LICENSE")),
    copyFile(join(root, "src", "book.css"), join(assets, "book.css")),
    copyFile(join(root, "src", "reading.js"), join(assets, "reading.js")),
    copyFile(join(root, "src", "tests.css"), join(assets, "tests.css")),
    copyFile(join(root, "src", "tests.js"), join(assets, "tests.js")),
  ]);
}

export async function buildBook(input, output) {
  const book = await readBook(input, markdown);
  const index = indexPage(book);
  const statements = await readStatements(input, book.exercises, markdown);
  const foundations = foundationsPage(book, statements);
  const pages = book.entries.map((entry, index) => readingPage(book, entry, index));
  const exerciseDir = join(output, "exercises");
  await mkdir(exerciseDir, { recursive: true });
  await Promise.all([
    copyAssets(output),
    buildTests(input, output, book.summaries, markdown, page),
    writeFile(join(output, ".nojekyll"), ""),
    writeFile(join(output, "index.html"), index),
    writeFile(join(output, "foundations.html"), foundations),
    ...pages.map((html, index) => writeFile(join(exerciseDir, `${book.entries[index].number}.html`), html)),
  ]);
  console.log(`已生成目录、${book.exercises.length} 个习题单元、${book.summaries.length} 个章末小节和数学依据索引。`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await buildBook(join(root, "content"), join(root, "docs"));
}
