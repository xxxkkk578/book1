import { copyFile, cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tex } from "@mdit/plugin-tex";
import katex from "katex";
import MarkdownIt from "markdown-it";

const root = fileURLToPath(new URL("../", import.meta.url));
const bookTitle = "近代数学基础";
const repository = "https://github.com/xxxkkk578/book1";
const labels = ["题目", "解答", "数学依据"];
const groups = [
  { id: "homework", name: "作业重点" },
  { id: "practice", name: "考点补练" },
];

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
const displayNumber = (exercise) => exercise.assignment ?? exercise.number;
const foundationId = (exercise) => `exercise-${exercise.number}`;
const numberedTitle = (exercise) =>
  `<span class="assignment-code">${escape(displayNumber(exercise))}</span> ${titleOf(exercise)}`;

async function readExercise(input, filename) {
  const source = (await readFile(join(input, filename), "utf8"))
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n");
  const tokens = markdown.parse(source, {});
  const titleAt = tokens.findIndex((token) => token.type === "heading_open");
  const titleToken = tokens[titleAt];
  if (titleAt !== 0 || titleToken.tag !== "h1") {
    throw new Error(`${filename} 应以一级标题开始。`);
  }

  const sections = {};
  const headings = tokens.flatMap((token, index) =>
    token.type === "heading_open" && token.tag === "h2" && token.level === 0
      ? [{ label: tokens[index + 1].content, lines: token.map }]
      : [],
  );
  if (headings.map(({ label }) => label).join() !== labels.join()) {
    throw new Error(`${filename} 需要按顺序写出题目、解答、数学依据三个二级标题。`);
  }

  const lines = source.split("\n");
  for (const [index, heading] of headings.entries()) {
    const section = lines
      .slice(heading.lines[1], headings[index + 1]?.lines[0])
      .join("\n")
      .trim();
    if (!section) throw new Error(`${filename} 的“${heading.label}”为空。`);
    sections[heading.label] = section;
  }

  const metadata = lines.slice(titleToken.map[1], headings[0].lines[0]);
  const readField = (label) =>
    metadata.find((line) => line.startsWith(`${label}：`))?.slice(label.length + 1).trim();
  const reference = readField("来源");
  if (!reference) throw new Error(`${filename} 缺少“来源”一行。`);
  const number = filename.slice(0, 2);
  const group = Number(number) <= 12 ? groups[0] : groups[1];
  return {
    filename,
    number,
    group,
    title: tokens[titleAt + 1].content,
    assignment: readField("作业编号") || undefined,
    reference,
    topic: readField("考点"),
    sections,
  };
}

function page({ title, description, prefix, math = false, foundations = false, content }) {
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
  <link rel="stylesheet" href="${prefix}assets/book.css">
  ${math ? `<script defer src="${prefix}assets/reading.js"></script>` : ""}
</head>
<body>
  <a class="skip" href="#main">跳到正文</a>
  <header class="masthead">
    <div class="frame masthead-inner">
      <a class="brand" href="${home}">${bookTitle}</a>
      <nav aria-label="全书导航">
        <a href="${home}#homework">作业重点</a>
        <a href="${home}#practice">考点补练</a>
        <a href="${prefix}foundations.html"${foundations ? ' aria-current="page"' : ""}>数学依据</a>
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

function directory(group, exercises) {
  const entries = exercises.filter((exercise) => exercise.group === group);
  return `<section class="directory directory-${group.id}" id="${group.id}" aria-labelledby="${group.id}-title">
    <div class="directory-heading">
      <h2 id="${group.id}-title">${group.name}</h2>
      <span>${entries.length} 道题</span>
    </div>
    <ol class="catalog" start="${Number(entries[0].number)}">
      ${entries.map((exercise) => `<li>
        <a class="catalog-link" href="exercises/${exercise.number}.html">
          <span class="number">${escape(displayNumber(exercise))}</span>
          <span class="catalog-text">
            <strong>${titleOf(exercise)}</strong>
            ${exercise.topic ? `<small>${inline(exercise, exercise.topic)}</small>` : ""}
          </span>
          <span class="arrow" aria-hidden="true">↗</span>
        </a>
      </li>`).join("\n")}
    </ol>
  </section>`;
}

function indexPage(exercises) {
  return page({
    title: `${bookTitle} · 习题复习册`,
    description: "近代数学基础考前复习。12 道重点作业题、4 项考点补练及逐题解答和数学依据。",
    prefix: "./",
    math: true,
    content: `<main class="frame index" id="main">
    <section class="hero" aria-labelledby="book-title">
      <div class="hero-copy">
        <p class="eyebrow">习题复习册</p>
        <h1 id="book-title">${bookTitle}</h1>
        <p>先独立做题，再核对解答、证明步骤及用到的定义、定理和公理。</p>
        <div class="hero-actions">
          <a class="button" href="exercises/${exercises[0].number}.html">开始做题 <span aria-hidden="true">→</span></a>
          <a class="text-link" href="#practice">看补练题 <span aria-hidden="true">↓</span></a>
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
    <div class="directories">
      ${directory(groups[0], exercises)}
      <div class="secondary-directories">
        ${directory(groups[1], exercises)}
        <section class="directory directory-practice foundation-directory" aria-labelledby="foundation-directory-title">
          <div class="directory-heading">
            <h2 id="foundation-directory-title">数学依据</h2>
            <span>${exercises.length} 小节</span>
          </div>
          <a class="text-link" href="foundations.html">查阅数学依据 <span aria-hidden="true">→</span></a>
        </section>
      </div>
    </div>
  </main>`,
  });
}

function sidebar(exercises, { current, foundations = false } = {}) {
  const label = foundations ? "数学依据目录" : "习题目录";
  return `<aside class="exercise-sidebar">
    <details class="exercise-menu" open>
      <summary>浏览${label}</summary>
      <nav aria-label="${label}">
        ${groups.map((group) => `<div class="side-group">
          <p>${group.name}</p>
          <ol>
            ${exercises.filter((exercise) => exercise.group === group).map((exercise) => `<li>
              <a href="${foundations ? `#${foundationId(exercise)}` : `${exercise.number}.html`}"${exercise === current ? ' aria-current="page"' : ""}>
                <span class="number">${escape(displayNumber(exercise))}</span><span>${titleOf(exercise)}</span>
              </a>
            </li>`).join("\n")}
          </ol>
        </div>`).join("\n")}
      </nav>
    </details>
  </aside>`;
}

function pagerLink(exercise, direction) {
  return exercise ? `<a class="pager-link" href="${exercise.number}.html">
    <span class="pager-label">${direction}</span>
    <span>${titleOf(exercise)}</span>
  </a>` : "";
}

function exercisePage(exercises, exercise, index) {
  const pagerLinks = [
    pagerLink(exercises[index - 1], "← 上一题"),
    pagerLink(exercises[index + 1], "下一题 →"),
  ].filter(Boolean).join("\n        ");
  const reference = [exercise.assignment, exercise.reference].filter(Boolean).join(" · ");
  const pageTitle = [exercise.assignment, exercise.title].filter(Boolean).join(" ");

  return page({
    title: `${pageTitle} · ${bookTitle}`,
    description: `${exercise.group.name}第 ${Number(exercise.number)} 题。含题目、解答和数学依据。`,
    prefix: "../",
    math: true,
    content: `<div class="frame reading-layout">
    ${sidebar(exercises, { current: exercise })}
    <main class="exercise" id="main">
      <nav class="breadcrumb" aria-label="当前位置">
        <a href="../index.html">目录</a>
        <span aria-hidden="true">/</span>
        <a href="../index.html#${exercise.group.id}">${exercise.group.name}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${exercise.assignment ? escape(exercise.assignment) : `第 ${Number(exercise.number)} 题`}</span>
      </nav>
      <article aria-labelledby="exercise-title">
        <header class="exercise-head">
          <h1 id="exercise-title">${exercise.assignment ? numberedTitle(exercise) : titleOf(exercise)}</h1>
          <dl class="metadata">
            <div><dt>来源</dt><dd>${inline(exercise, reference)}</dd></div>
            ${exercise.topic ? `<div><dt>考点</dt><dd>${inline(exercise, exercise.topic)}</dd></div>` : ""}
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
        <a class="reading-section foundation-link" id="foundations" href="../foundations.html#${foundationId(exercise)}">
          <span class="section-name">查看本题的数学依据</span><span class="arrow" aria-hidden="true">→</span>
        </a>
      </article>
      <nav class="pager" aria-label="相邻习题">
        ${pagerLinks}
      </nav>
    </main>
  </div>`,
  });
}

function foundationsPage(exercises) {
  const sections = exercises.map((exercise) => {
    const id = foundationId(exercise);
    return `<section class="foundation-section" id="${id}" aria-labelledby="${id}-title">
        <div class="foundation-heading">
          <h2 id="${id}-title">${numberedTitle(exercise)}</h2>
          <a class="foundation-backlink" href="exercises/${exercise.number}.html">返回题目 <span aria-hidden="true">→</span></a>
        </div>
        <div class="prose">${part(exercise, "数学依据")}</div>
      </section>`;
  }).join("\n      ");

  return page({
    title: `数学依据 · ${bookTitle}`,
    description: "按题查阅 12 道重点作业题和 4 项补练使用的定义、定理和公理。",
    prefix: "./",
    math: true,
    foundations: true,
    content: `<div class="frame reading-layout">
    ${sidebar(exercises, { foundations: true })}
    <main class="exercise" id="main">
      <header class="exercise-head">
        <h1>数学依据</h1>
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
  ]);
}

export async function buildBook(input, output) {
  const files = (await readdir(input)).filter((file) => /^\d{2}-.+\.md$/u.test(file)).sort();
  const expected = Array.from({ length: 16 }, (unused, index) =>
    String(index + 1).padStart(2, "0"),
  ).join();
  if (files.map((file) => file.slice(0, 2)).join() !== expected) {
    throw new Error("请在 content/ 中为 01 至 16 每题各放一份 Markdown 文件。");
  }

  const exercises = await Promise.all(files.map((file) => readExercise(input, file)));
  const index = indexPage(exercises);
  const foundations = foundationsPage(exercises);
  const pages = exercises.map((exercise, index) => exercisePage(exercises, exercise, index));
  const exerciseDir = join(output, "exercises");
  await mkdir(exerciseDir, { recursive: true });
  await Promise.all([
    copyAssets(output),
    writeFile(join(output, ".nojekyll"), ""),
    writeFile(join(output, "index.html"), index),
    writeFile(join(output, "foundations.html"), foundations),
    ...pages.map((html, index) => writeFile(join(exerciseDir, `${exercises[index].number}.html`), html)),
  ]);
  console.log(`已生成目录、${exercises.length} 道习题和数学依据。`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await buildBook(join(root, "content"), join(root, "docs"));
}
