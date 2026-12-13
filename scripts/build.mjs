import { copyFile, cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tex } from "@mdit/plugin-tex";
import katex from "katex";
import MarkdownIt from "markdown-it";
import { bookTitle, displayNumber, groups, readBook, renderReview, renderSummary } from "./book-content.mjs";
import { buildTests, readTestChapters, referenceGroup } from "./build-tests.mjs";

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

function page({ title, description, prefix, math = false, past = false, foundations = false, tests = false, cards = false, content }) {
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
  <link rel="stylesheet" href="${prefix}assets/book.css">${tests || foundations || cards ? `
  <link rel="stylesheet" href="${prefix}assets/tests.css">` : ""}${tests ? `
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
        <a href="${prefix}past/index.html"${past ? ' aria-current="page"' : ""}>往年原题</a>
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

const examOrderPast = (exercises) => exercises.filter((exercise) => exercise.paperNumber);
const examLabel = (exercise) => {
  const match = exercise.group.id.match(/^chapter-(\d+)$/);
  return match ? match[1] : "附录";
};
const examTitleLabel = (exercise) => {
  const label = examLabel(exercise);
  return label === "附录" ? "选读附录" : `本次第 ${label} 题`;
};

function paperCatalog(entries, hrefFor) {
  return `<ol class="catalog">
      ${entries.map((exercise) => `<li${exercise.group.id === "appendix" ? ' id="appendix"' : ""}>
        <a class="catalog-link" href="${hrefFor(exercise)}">
          <span class="number">${escape(examLabel(exercise))}</span>
          <span class="catalog-text">
            <strong>${titleOf(exercise)}</strong>
            <small>原卷第 ${escape(exercise.paperNumber)} 题 · ${inline(exercise, exercise.topic)}</small>
          </span>
          <span class="arrow" aria-hidden="true">↗</span>
        </a>
      </li>`).join("\n")}
    </ol>`;
}

function paperIndex(exercises) {
  const entries = examOrderPast(exercises);
  return `<section class="directory directory-past" id="past" aria-labelledby="past-title">
    <div class="directory-heading">
      <h2 id="past-title">往年原题</h2>
      <span>${entries.length} 道题 · 共 100 分</span>
    </div>
    <p class="paper-note">2025—2026 学年第 1 学期 · 按本次考试对应顺序排列</p>
    ${paperCatalog(entries, (exercise) => `past/${exercise.paperNumber}.html`)}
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
        <a class="text-link" href="past/index.html">往年原题 <span aria-hidden="true">→</span></a>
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
          <p>${foundations ? `<a href="#${group.id}">${escape(group.name)}</a>` : escape(group.name)}</p>
          <ol>
            ${entries.filter((entry) => entry.group === group).map(link).join("\n")}
          </ol>
        </div>`).join("\n")}
      </nav>
    </details>
  </aside>`;
}

function pastSidebar(pastEntries, { current } = {}) {
  return `<aside class="exercise-sidebar">
    <details class="exercise-menu" open>
      <summary>浏览往年原题</summary>
      <nav aria-label="往年原题目录">
        <div class="side-group">
          <p><a href="index.html"${!current ? ' aria-current="page"' : ""}>往年原题 · 按本次考题顺序</a></p>
          <ol>
            ${pastEntries.map((entry) => `<li>
              <a href="${entry.paperNumber}.html"${entry === current ? ' aria-current="page"' : ""}>
                <span class="number">${escape(examLabel(entry))}</span><span>${titleOf(entry)}<small class="past-badge">原卷第 ${escape(entry.paperNumber)} 题</small></span>
              </a>
            </li>`).join("\n")}
          </ol>
        </div>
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

function pastPagerLink(exercise, direction) {
  return exercise ? `<a class="pager-link" href="${exercise.paperNumber}.html">
    <span class="pager-label">${direction} · ${escape(examTitleLabel(exercise))}（原卷 ${escape(exercise.paperNumber)}）</span>
    <span>${titleOf(exercise)}</span>
  </a>` : "";
}

function exerciseBody(exercise, summary, { isPast = false } = {}) {
  const reference = exercise.assignment
    ? `作业 ${exercise.assignment} · ${exercise.reference}`
    : exercise.reference;
  const detailed = `../foundations.html#${foundationId(exercise)}`;
  const summaryHref = summary ? `${isPast ? "../exercises/" : ""}${summary.number}.html` : "";
  const concepts = summary?.topics.flatMap(({ items }) => items.filter((item) => item.exercises.includes(exercise)));
  const heading = isPast
    ? `<span class="section-code">${escape(examTitleLabel(exercise))}</span> ${titleOf(exercise)}`
    : numberedTitle(exercise);
  return `<header class="exercise-head">
          <h1 id="exercise-title">${heading}</h1>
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
            <h2 class="section-name"><a href="${summaryHref}"><span class="section-code">${summary.code}</span> ${summary.title} →</a></h2>
            <a class="foundation-backlink" href="${detailed}">查看本题的条件与结论</a>
          </div>
          <div class="concept-links">${concepts.map(({ id, title }) =>
            `<a href="${summaryHref}#${id}">${escape(title)}</a>`).join(" ")}</div>
        </section>` : `<a class="reading-section foundation-link" id="foundations" href="${detailed}">
          <span class="section-name">查看本题的数学依据</span><span class="arrow" aria-hidden="true">→</span>
        </a>`}`;
}

function chapterSummary(chapter) {
  const { summary, number, questions, groups } = chapter;
  const byConcept = new Map(groups.map((group) => [group.concept, group]));
  return `<header class="exercise-head">
          <h1 id="exercise-title">${numberedTitle(summary)}</h1>
          <div class="summary-links">
            <span>${groups.length} 个知识点 · ${questions.length} 张卡片</span>
            <a class="text-link" href="../tests/${number}-a.html">练习本章填空题 →</a>
          </div>
        </header>
        ${renderSummary(summary, escape, (unit) => `${unit}.html`, (item, exercises) =>
          referenceGroup(byConcept.get(item), escape, { view: "summary", exercises }))}`;
}

function readingPage({ entries, summaries }, entry, index, chapters) {
  const pagerLinks = [
    pagerLink(entries[index - 1], "← 上一节"),
    pagerLink(entries[index + 1], "下一节 →"),
  ].filter(Boolean).join("\n        ");
  const pageTitle = `${displayNumber(entry)} ${entry.title}`;
  const body = entry.topics
    ? chapterSummary(chapters.find((chapter) => chapter.summary === entry))
    : exerciseBody(entry, summaries.find((summary) => summary.group === entry.group));
  return page({
    title: `${pageTitle} · ${bookTitle}`,
    description: `${entry.group.name} · ${pageTitle}。${entry.topics ? "定义、公理、定理及对应练习。" : "含题目、解答和数学依据。"}`,
    prefix: "../",
    math: true,
    cards: Boolean(entry.topics),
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

function pastIndexPage(pastEntries) {
  return page({
    title: `往年原题 · ${bookTitle}`,
    description: "2025—2026 学年第 1 学期期末试卷往年原题共 7 道，按本次考试对应顺序排列查阅与自测。",
    prefix: "../",
    math: true,
    past: true,
    content: `<div class="frame reading-layout">
    ${pastSidebar(pastEntries)}
    <main class="exercise" id="main">
      <nav class="breadcrumb" aria-label="当前位置">
        <a href="../index.html">目录</a>
        <span aria-hidden="true">/</span>
        <span>往年原题</span>
      </nav>
      <header class="exercise-head">
        <h1 id="exercise-title">往年原题</h1>
        <p class="paper-note">2025—2026 学年第 1 学期期末试卷 · 按本次考试对应顺序排列 · 共 ${pastEntries.length} 道题（100 分）</p>
        <div class="hero-actions">
          <a class="button" href="${pastEntries[0].paperNumber}.html">从第 1 题开始 <span aria-hidden="true">→</span></a>
        </div>
      </header>
      ${paperCatalog(pastEntries, (exercise) => `${exercise.paperNumber}.html`)}
    </main>
  </div>`,
  });
}

function pastReadingPage({ summaries }, pastEntries, entry, index) {
  const pagerLinks = [
    pastPagerLink(pastEntries[index - 1], "← 上一题"),
    pastPagerLink(pastEntries[index + 1], "下一题 →"),
  ].filter(Boolean).join("\n        ");
  const pageTitle = `${examTitleLabel(entry)} ${entry.title}`;
  const body = exerciseBody(entry, summaries.find((summary) => summary.group === entry.group), { isPast: true });
  return page({
    title: `${pageTitle} · 往年原题 · ${bookTitle}`,
    description: `往年原题 · ${pageTitle}（原卷第 ${entry.paperNumber} 题）。含题目、解答和数学依据。`,
    prefix: "../",
    math: true,
    past: true,
    content: `<div class="frame reading-layout">
    ${pastSidebar(pastEntries, { current: entry })}
    <main class="exercise" id="main">
      <nav class="breadcrumb" aria-label="当前位置">
        <a href="../index.html">目录</a>
        <span aria-hidden="true">/</span>
        <a href="index.html">往年原题</a>
      </nav>
      <article aria-labelledby="exercise-title">
        ${body}
      </article>
      <nav class="pager" aria-label="相邻原题">
        ${pagerLinks}
      </nav>
    </main>
  </div>`,
  });
}

function cardLink({ items, concept, summary, number }, home) {
  const chapter = home === summary.group ? "" : `第 ${number} 章 · `;
  const range = items.length === 1 ? items[0].n : `${items[0].n}–${items.at(-1).n}`;
  return `<a href="#${summary.group.id}-q-${items[0].n}"><span>${chapter}第 ${range} 题</span> ${escape(concept.title)}</a>`;
}

function exerciseGuide(exercise, matches, linksForNote) {
  const id = foundationId(exercise);
  const links = (cards) => cards.map((group) => cardLink(group, exercise.group)).join("\n");
  return `<section class="foundation-section" id="${id}" aria-labelledby="${id}-title">
    <div class="foundation-heading">
      <h2 id="${id}-title">${numberedTitle(exercise)}</h2>
      <a class="foundation-backlink" href="exercises/${exercise.number}.html">返回题目 <span aria-hidden="true">→</span></a>
    </div>
    <nav class="concept-links" aria-label="本题相关卡片">${links(matches)}</nav>
    <details class="statement-notes">
      <summary><span class="toggle-mark" aria-hidden="true"></span>查看本题依据原文与出处</summary>
      <div class="prose">${exercise.notes.map((note) => `${note.headingHtml}
        <div class="uses">相关卡片 ${links(linksForNote.get(note.key))}</div>
        ${note.body}`).join("\n")}</div>
    </details>
  </section>`;
}

function foundationsPage({ exercises, entries }, chapters) {
  const cards = chapters.flatMap((chapter) => chapter.groups);
  const total = chapters.reduce((sum, chapter) => sum + chapter.questions.length, 0);
  // The optional seventh exam problem draws on the first and fifth chapters.
  // Its three sources have no separate quiz, so reuse the relevant C groups.
  const appendixKeys = {
    "25-1": ["13-1", "09-1"],
    "25-2": ["09-5"],
    "25-3": ["09-1", "08-12"],
  };
  const guides = new Map();
  for (const exercise of exercises) {
    const home = exercise.group;
    const linksForNote = new Map(exercise.keys.map((key) => {
      const matches = appendixKeys[key]
        ? appendixKeys[key].map((k) => cards.find((g) => g.concept.keys.includes(k)))
        : cards.filter((g) => g.concept.keys.includes(key));
      if (!matches.length || matches.includes(undefined)) throw new Error(`数学依据 ${key} 缺少对应卡片。`);
      return [key, matches];
    }));
    const matches = new Set([...linksForNote.values()].flat());
    const ordered = cards.filter((g) => matches.has(g))
      .sort((a, b) => Number(b.summary.group === home) - Number(a.summary.group === home));
    // Keep old exercise/theory URLs and place the selected guide immediately
    // before its first relevant card, without duplicating shared exercises.
    const position = home.id === "appendix" ? "appendix" : ordered[0];
    guides.set(position, (guides.get(position) ?? "") + exerciseGuide(exercise, ordered, linksForNote));
  }
  const sections = chapters.map((chapter) => {
    const { number, title, summary, groups } = chapter;
    return `<section class="reference-chapter" id="${summary.group.id}">
      <div class="chapter-bar">
        <h2 class="chapter-title">第 ${number} 章 · ${title}</h2>
        <a class="text-link" href="tests/${number}-c.html">C 版 · ${chapter.questions.length} 题 →</a>
      </div>
      <details class="statement-notes chapter-guide">
        <summary><span class="toggle-mark" aria-hidden="true"></span>按知识点查找（${groups.length}）</summary>
        <nav class="concept-links" aria-label="第 ${number} 章知识点">${groups.map((g) => cardLink(g, summary.group)).join("\n")}</nav>
      </details>
      ${groups.map((g) => (guides.get(g) ?? "") + referenceGroup(g, escape, { view: "index" })).join("\n")}
      <a class="text-link" href="#main">↑ 返回章节目录</a>
    </section>`;
  }).join("\n");

  return page({
    title: `数学依据 · ${bookTitle}`,
    description: "按章节、知识点和习题查阅 C 版原题卡片中的条件、结论与完整数学依据。",
    prefix: "./",
    math: true,
    foundations: true,
    content: `<div class="frame reading-layout">
    ${sidebar(entries, { foundations: true })}
    <main class="exercise reference-index" id="main">
      <header class="exercise-head">
        <h1>数学依据</h1>
        <p>共 ${total} 张卡片，题号与测试题 C 版一致。每题先列条件，再列结论。</p>
        <ol class="catalog chapter-links">
          ${chapters.map(({ summary: { group } }, i) => `<li>
            <a class="catalog-link" href="#${group.id}">
              <span class="number">${i + 1}</span><span>${escape(group.title)}</span><span aria-hidden="true">↓</span>
            </a>
          </li>`).join("\n")}
        </ol>
      </header>
      ${sections}
      <div id="appendix">${guides.get("appendix")}</div>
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
  const pastEntries = examOrderPast(book.exercises);
  const index = indexPage(book);
  const chapters = await readTestChapters(input, book.summaries, markdown);
  const foundations = foundationsPage(book, chapters);
  const pages = book.entries.map((entry, index) => readingPage(book, entry, index, chapters));
  const pastIndex = pastIndexPage(pastEntries);
  const pastPages = pastEntries.map((entry, index) => pastReadingPage(book, pastEntries, entry, index));
  const exerciseDir = join(output, "exercises");
  const pastDir = join(output, "past");
  await Promise.all([
    mkdir(exerciseDir, { recursive: true }),
    mkdir(pastDir, { recursive: true }),
  ]);
  await Promise.all([
    copyAssets(output),
    buildTests(output, chapters, markdown, page),
    writeFile(join(output, ".nojekyll"), ""),
    writeFile(join(output, "index.html"), index),
    writeFile(join(output, "foundations.html"), foundations),
    writeFile(join(pastDir, "index.html"), pastIndex),
    ...pages.map((html, index) => writeFile(join(exerciseDir, `${book.entries[index].number}.html`), html)),
    ...pastPages.map((html, index) => writeFile(join(pastDir, `${pastEntries[index].paperNumber}.html`), html)),
  ]);
  console.log(`已生成目录、${book.exercises.length} 个习题单元、${pastEntries.length} 个往年原题专页、${book.summaries.length} 个章末小节和数学依据索引。`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await buildBook(join(root, "content"), join(root, "docs"));
}
