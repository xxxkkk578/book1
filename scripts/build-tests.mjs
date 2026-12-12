import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { bookTitle } from "./book-content.mjs";

const modes = [
  { id: "a", label: "A", given: "条件", blank: "结论" },
  { id: "b", label: "B", given: "结论", blank: "条件" },
];

const href = (chapter, mode) => `${chapter.number}-${mode.id}.html`;
const twoDigits = (n) => String(n).padStart(2, "0");

// Each question supplies both halves once. The two versions use exactly the
// same question order, context and reference, with the visible half reversed.
async function readChapter(input, summary, number, markdown) {
  const filename = `tests/${number}.md`;
  const source = await readFile(join(input, filename), "utf8");
  const concepts = summary.topics.flatMap((topic) => topic.items);
  const questions = [];
  let current;
  let next = 0;
  for (const block of source.trim().replace(/\r\n/g, "\n").split(/\n[ \t]*\n+/)) {
    const heading = block.match(/^## (\d+)\.(\d+)$/);
    if (heading) {
      if (current && questions.at(-1)?.concept !== current) {
        throw new Error(`${filename} 未给「${current.title}」出题。`);
      }
      current = concepts[next++];
      if (current?.id !== `concept-${heading[1]}-${heading[2]}`) {
        throw new Error(`${filename} 的 ${block} 与章末汇总顺序不符。`);
      }
      continue;
    }
    const match = block.match(/^题干：(.+)\n条件：(.+)\n结论：(.+)$/);
    if (!current || !match || match[2] === match[3]) {
      throw new Error(`${filename} 第 ${questions.length + 1} 题需要题干、条件和结论。`);
    }
    const [context, condition, result] = match.slice(1).map((text) => markdown.renderInline(text, { filename }));
    questions.push({ context, 条件: condition, 结论: result, concept: current });
  }
  if (next !== concepts.length || questions.at(-1)?.concept !== concepts.at(-1)) {
    throw new Error(`${filename} 没有覆盖本章所有知识点。`);
  }
  return { number, summary, title: markdown.utils.escapeHtml(summary.group.title), count: concepts.length, questions };
}

function directory(chapters) {
  const total = chapters.reduce((n, c) => n + c.questions.length, 0);
  return `<main class="frame test-directory" id="main">
    <header>
      <p class="eyebrow">测试题 · ${chapters.length} 章 · 每版 ${total} 题</p>
      <h1>数学依据填空题</h1>
      <p>A 版给条件，填结论。B 版给结论，填条件。两版题号相同，答完一题就能展开答案核对。</p>
    </header>
    <ol class="test-chapters">
      ${chapters.map((c) => `<li id="${c.summary.group.id}">
        <span class="test-index" aria-hidden="true">${twoDigits(c.number)}</span>
        <div>
          <h2>${c.title}</h2>
          <p>${c.count} 个知识点 · ${c.questions.length} 道填空题</p>
        </div>
        <div class="test-actions">
          ${modes.map((m) => `<a href="${href(c, m)}" aria-label="第 ${c.number} 章 ${m.label} 版，填${m.blank}"><b>${m.label}</b> 填${m.blank}</a>`).join("\n")}
        </div>
      </li>`).join("\n")}
    </ol>
  </main>`;
}

function sidebar(chapters, chapter, mode) {
  return `<aside class="exercise-sidebar test-sidebar">
    <details class="exercise-menu" open>
      <summary>测试题目录与题号</summary>
      <nav aria-label="测试题目录">
        <div class="side-group">
          <p><a class="text-link" href="index.html">测试题目录</a></p>
          <ol>${chapters.map((c) => `<li>
            <a href="${href(c, mode)}"${c === chapter ? ' aria-current="page"' : ""}>
              <span class="number">${twoDigits(c.number)}</span>${c.title}
            </a>
          </li>`).join("\n")}</ol>
        </div>
        <p class="jump-title">本章题号</p>
        <ol class="jump-list">
          ${chapter.questions.map((_, i) => `<li><a href="#q-${i + 1}" aria-label="第 ${i + 1} 题">${twoDigits(i + 1)}</a></li>`).join("\n")}
        </ol>
      </nav>
    </details>
  </aside>`;
}

function questionCard(q, n, mode, summary, escape) {
  return `<article id="q-${n}" class="test-item" aria-label="第 ${n} 题">
    <div class="test-stem">
      <span class="test-index">${twoDigits(n)}</span>
      <p>${q.context}</p>
    </div>
    <div class="test-row given"><span>${mode.given}</span><p>${q[mode.given]}</p></div>
    <label class="test-row blank"><span>${mode.blank}</span>
      <textarea rows="1" autocomplete="off" spellcheck="false" aria-label="第 ${n} 题，填${mode.blank}" placeholder="在这里填写${mode.blank}，也可默答"></textarea>
    </label>
    <details class="test-answer">
      <summary><span class="toggle-mark" aria-hidden="true"></span><span class="show-answer">查看答案</span><span class="hide-answer">收起答案</span></summary>
      <div class="answer-body">
        <div class="test-row"><span>${mode.blank}</span><p>${q[mode.blank]}</p></div>
        <a href="../exercises/${summary.number}.html#${q.concept.id}">回看 ${summary.code} · ${escape(q.concept.title)} →</a>
      </div>
    </details>
  </article>`;
}

function testPage(chapters, chapter, mode, escape) {
  const { number, title, summary, questions } = chapter;
  const adjacent = (c, label) => c ? `<a class="pager-link" href="${href(c, mode)}">
    <span class="pager-label">${label} · 第 ${c.number} 章</span><span>${c.title}</span></a>` : "";
  return `<div class="frame reading-layout test-layout">
    ${sidebar(chapters, chapter, mode)}
    <main id="main" class="test-sheet">
      <nav class="breadcrumb" aria-label="当前位置">
        <a href="index.html">测试题</a><span aria-hidden="true">/</span>
        <span>第 ${number} 章 · 数学依据填空</span>
      </nav>
      <header class="exercise-head">
        <h1>${title}</h1>
        <p>${mode.id === "a"
          ? "根据所给条件，补全定义、公式或定理的结论。"
          : "按原定义或定理补全条件。定理中的充分条件未必是必要条件。"}</p>
      </header>
      <div class="test-toolbar">
        <nav class="test-actions" aria-label="切换填空版本">
          ${modes.map((m) => `<a href="${href(chapter, m)}"${mode === m ? ' aria-current="page"' : ""}><b>${m.label}</b> 给${m.given}，填${m.blank}</a>`).join("\n")}
        </nav>
        <span class="tally"><span hidden>已填 <output>0</output> / </span>${questions.length} 题</span>
      </div>
      ${questions.map((q, i) => questionCard(q, i + 1, mode, summary, escape)).join("\n")}
      <nav class="pager" aria-label="相邻章节">
        ${[
          adjacent(chapters[number - 2], "← 上一章"),
          adjacent(chapters[number], "下一章 →") || '<a class="pager-link" href="index.html">返回测试题目录 →</a>',
        ].filter(Boolean).join("\n        ")}
      </nav>
    </main>
  </div>`;
}

export async function buildTests(input, output, summaries, markdown, page) {
  const chapters = await Promise.all(summaries.map((summary, i) => readChapter(input, summary, i + 1, markdown)));
  const dir = join(output, "tests");
  await mkdir(dir, { recursive: true });
  const write = (file, title, content) => writeFile(join(dir, file), page({
    title: `${title} · ${bookTitle}`, prefix: "../", tests: true, math: true,
    description: `${title}。根据章末数学依据，练习补全定义、公理和定理，逐题查看答案。`,
    content,
  }));
  await Promise.all([
    write("index.html", "数学依据填空题", directory(chapters)),
    ...chapters.flatMap((c) => modes.map((m) => write(
      href(c, m), `第 ${c.number} 章 ${c.title} · ${m.label} 版填${m.blank}`,
      testPage(chapters, c, m, markdown.utils.escapeHtml),
    ))),
  ]);
}
