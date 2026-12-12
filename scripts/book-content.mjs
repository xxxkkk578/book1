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

export function renderReview(escape, exerciseHref, theoryHref) {
  const links = (items, href) => Object.entries(items).map(([label, key]) =>
    `<a href="${escape(href(key))}">${escape(label)}</a>`,
  ).join(" ");

  return `<p class="review-intro">本次闭卷共 6 题，第 2–6 题以证明为主，也有计算。下列练习按课堂记录选配，原卷题号和分值沿用 2025—2026 学年第 1 学期试卷。</p>
  <ol class="review-list">
    ${chapters.map((item, index) => `<li id="${item.id}">
      <h3><span>第 ${index + 1} 题</span> ${escape(item.title)}</h3>
      <p>${escape(item.scope)}</p>
      <dl>
        <dt>练习</dt><dd>${item.units.map(({ number, label, code }) =>
          `<a href="${escape(exerciseHref(number))}"><span>${code}</span> ${escape(label)}</a>`,
        ).join(" ")}</dd>
        <dt>依据</dt><dd>${links(item.theory, theoryHref)}</dd>${Object.keys(item.related).length
          ? `\n        <dt>关联</dt><dd>${links(item.related, exerciseHref)}</dd>` : ""}
      </dl>
    </li>`).join("\n")}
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

export async function readExercises(input, markdown) {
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
    let count = 0;
    for (const token of tokens) {
      if (token.type !== "heading_open" || token.tag !== "h3") continue;
      const key = `${exercise.number}-${++count}`;
      subsections.add(key);
      token.attrSet("id", `theory-${key}`);
    }
    exercise.foundations = markdown.renderer.render(tokens, markdown.options, exercise);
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
