import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import review from "../content/review.json" with { type: "json" };

export const bookTitle = "近代数学基础";
const chapters = review.map((item, index) => ({
  id: `chapter-${index + 1}`,
  name: `第 ${index + 1} 题 · ${item.title}`,
  title: item.title,
  scope: item.scope,
  theory: item.theory,
  related: item.related ?? {},
  units: item.practice.map(([number, label], position) => ({
    number, label, code: `${index + 1}.${position + 1}`,
  })),
}));
const appendix = {
  id: "appendix",
  name: "附录 · 选读",
  units: [{ number: "25", code: "附录" }],
};
export const groups = [...chapters, appendix];

const labels = ["题目", "解答", "数学依据"];

export function displayNumber(exercise) {
  return exercise.code;
}

export function pastPaper(exercises) {
  return exercises.filter((exercise) => exercise.paperNumber)
    .sort((a, b) => Number(a.paperNumber) - Number(b.paperNumber));
}

export function renderReview(summaries, escape, exerciseHref) {
  const links = (items, href) => Object.entries(items).map(([label, key]) =>
    `<a href="${escape(href(key))}">${escape(label)}</a>`,
  ).join(" ");

  return `<p class="review-intro">本次闭卷共 6 题，第 2–6 题以证明为主，也有计算。下列练习按课堂记录选配，原卷题号和分值沿用 2025—2026 学年第 1 学期试卷。</p>
  <ol class="review-list">
    ${summaries.map((summary, index) => {
      const item = summary.group;
      const href = exerciseHref(summary.number);
      return `<li id="${item.id}">
      <h3><span>第 ${index + 1} 题</span> ${escape(item.title)}</h3>
      <p>${escape(item.scope)}</p>
      <dl>
        <dt>练习</dt><dd>${item.units.map(({ number, label, code }) =>
          `<a href="${escape(exerciseHref(number))}"><span>${code}</span> ${escape(label)}</a>`,
        ).join(" ")}</dd>${Object.keys(item.related).length
          ? `\n        <dt>关联</dt><dd>${links(item.related, exerciseHref)}</dd>` : ""}
        <dt>章末</dt><dd><a class="summary-link" href="${href}"><span>${summary.code}</span> ${summary.title}</a>
          ${links(item.theory, (key) => `${href}#${summary.byKey.get(key).id}`)}</dd>
      </dl>
    </li>`;
    }).join("\n")}
  </ol>`;
}

async function readExercise(input, filename, markdown) {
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
  const assignment = readField("作业编号");
  const paperNumber = readField("原卷题号");
  return {
    filename,
    number,
    title: tokens[titleAt + 1].content,
    assignment,
    paperNumber,
    reference,
    topic: readField("考点"),
    sections,
  };
}

async function readExercises(input, markdown) {
  const files = (await readdir(input)).filter((file) => /^\d{2}-.+\.md$/u.test(file)).sort();
  if (files.some((file, index) => Number(file.slice(0, 2)) !== index + 1)) {
    throw new Error("content/ 中的单元须从 01 开始连续编号，且每个编号只能出现一次。");
  }

  const exercises = await Promise.all(files.map((file) => readExercise(input, file, markdown)));
  const past = pastPaper(exercises);
  if (past.map((exercise) => exercise.paperNumber).join() !== "1,2,3,4,5,6,7") {
    throw new Error("往年原题须完整收录原卷第 1 至 7 题，每题各一次。");
  }

  // Use the same subsection anchors for the web book and the EPUB.
  const units = new Map(exercises.map((exercise) => [exercise.number, exercise]));
  const subsections = new Set();
  for (const exercise of exercises) {
    const tokens = markdown.parse(exercise.sections["数学依据"], exercise);
    const starts = tokens.flatMap((t, i) => t.type === "heading_open" && t.tag === "h3" ? [i] : []);
    if (starts[0] !== 0) throw new Error(`${exercise.filename} 的数学依据须以三级标题开头。`);
    const render = (start, end) => markdown.renderer.render(tokens.slice(start, end), markdown.options, exercise);
    exercise.notes = starts.map((start, i) => {
      const key = `${exercise.number}-${i + 1}`;
      subsections.add(key);
      tokens[start].attrSet("id", `theory-${key}`);
      // Markdown headings consist of opening, inline and closing tokens.
      return {
        key,
        headingHtml: render(start, start + 3), body: render(start + 3, starts[i + 1]),
      };
    });
    exercise.keys = exercise.notes.map((note) => note.key);
    exercise.foundations = exercise.notes.map(({ headingHtml, body }) => headingHtml + body).join("");
  }
  for (const item of chapters) {
    for (const key of Object.values(item.related)) {
      if (!units.has(key)) throw new Error(`复习目录「${item.title}」缺少关联单元 ${key}。`);
    }
    for (const key of Object.values(item.theory)) {
      if (!subsections.has(key)) throw new Error(`复习目录「${item.title}」缺少数学依据 ${key}。`);
    }
  }
  // File numbers keep existing links stable. Only the chapter order controls reading.
  const ordered = groups.flatMap((group) => group.units.map(({ number, code }) => {
    const exercise = units.get(number);
    if (!exercise) throw new Error(`「${group.name}」的单元 ${number} 缺失或重复。`);
    units.delete(number);
    return { ...exercise, group, code };
  }));
  if (units.size) throw new Error(`未分配章节的单元：${[...units.keys()].join("、")}。`);
  return ordered;
}

// The source keys on each heading map the consolidated text back to individual
// exercise notes. A definition can serve multiple exercises, and vice versa.
async function readSummary(input, markdown, exercises, group, index) {
  const filename = `foundations/${index + 1}.md`;
  const source = (await readFile(join(input, filename), "utf8")).trim().replace(/\r\n/g, "\n");
  const lines = source.split("\n");
  const headings = markdown.parse(source, {}).filter((token) => token.type === "heading_open");
  const byKey = new Map();
  const topics = [];
  if (headings[0]?.map[0] !== 0) throw new Error(`${filename} 应以主题标题开始。`);
  for (const [i, heading] of headings.entries()) {
    const [start, end] = heading.map;
    const title = lines[start].replace(/^#+\s+/, "");
    const body = lines.slice(end, headings[i + 1]?.map[0]).join("\n").trim();
    if (heading.tag === "h2" && !body) {
      topics.push({ title, id: `topic-${topics.length + 1}`, items: [] });
      continue;
    }
    const topic = topics.at(-1);
    const match = title.match(/^(.+?)\s+\[(\d{2}-\d+(?:,\s*\d{2}-\d+)*)\]$/);
    if (!topic || heading.tag !== "h3" || !match || !body) {
      throw new Error(`${filename} 第 ${start + 1} 行应为主题或带有依据编号的知识点，且知识点下须有正文。`);
    }
    const keys = match[2].split(/,\s*/);
    const item = {
      keys,
      title: match[1],
      id: `concept-${topics.length}-${topic.items.length + 1}`,
      html: markdown.render(body, { filename }),
      exercises: exercises.filter((exercise) => exercise.keys.some((key) => keys.includes(key))),
    };
    for (const key of keys) {
      if (!item.exercises.some((exercise) => exercise.keys.includes(key))) {
        throw new Error(`${filename} 引用了不存在的依据 ${key}。`);
      }
      if (!byKey.has(key)) byKey.set(key, item);
    }
    topic.items.push(item);
  }
  if (topics.some(({ items }) => !items.length)) throw new Error(`${filename} 有空主题。`);
  const required = exercises.filter((e) => e.group === group).flatMap((e) => e.keys);
  const missing = [...new Set([...required, ...Object.values(group.theory)])].filter((key) => !byKey.has(key));
  if (missing.length) throw new Error(`${filename} 缺少数学依据 ${missing.join("、")}。`);
  return {
    group, filename, topics, byKey, title: "本章数学依据",
    code: `${index + 1}.${group.units.length + 1}`,
    number: `foundations-${index + 1}`,
  };
}

export async function readBook(input, markdown) {
  const exercises = await readExercises(input, markdown);
  const summaries = await Promise.all(chapters.map((group, index) =>
    readSummary(input, markdown, exercises, group, index),
  ));
  const entries = groups.flatMap((group, i) => {
    const units = exercises.filter((exercise) => exercise.group === group);
    return summaries[i] ? [...units, summaries[i]] : units;
  });
  return { exercises, summaries, entries };
}

export function renderSummary(summary, escape, href, renderCards) {
  const renderItem = (item) => {
    const exercises = `<p class="uses">对应练习 ${item.exercises.map((exercise) =>
      `<a href="${href(exercise.number)}" title="${escape(exercise.title)}">${exercise.code}${exercise.paperNumber ? ` · 原卷 ${exercise.paperNumber}` : ""}</a>`,
    ).join(" ")}</p>`;
    if (renderCards) return renderCards(item, exercises);
    return `<section class="concept" id="${item.id}">
      <h3>${escape(item.title)}</h3>
      <div class="prose">${item.html}</div>
      ${exercises}
    </section>`;
  };
  return `<nav class="topic-nav" aria-label="本节主题">
    <ol>${summary.topics.map(({ id, title }) =>
      `<li><a href="#${id}">${escape(title)}</a></li>`).join("\n")}</ol>
  </nav>
  ${summary.topics.map((topic, index) => `<section class="topic" id="${topic.id}">
    <h2><span>${index + 1}</span> ${escape(topic.title)}</h2>
    ${topic.items.map(renderItem).join("\n")}
  </section>`).join("\n")}`;
}
