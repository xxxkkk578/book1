import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import review from "../content/review.json" with { type: "json" };

export const bookTitle = "近代数学基础";
export const groups = [
  { id: "homework", name: "作业重点" },
  { id: "practice", name: "考点补练" },
  { id: "past", name: "往年原题" },
];

const labels = ["题目", "解答", "数学依据"];

export function displayNumber(exercise) {
  return exercise.assignment ?? exercise.paperNumber ?? exercise.number;
}

export function renderReview(escape, exerciseHref, theoryHref) {
  const links = (items, href) => Object.entries(items).map(([label, key]) =>
    `<a href="${escape(href(key))}">${escape(label)}</a>`,
  ).join(" ");

  return `<p class="review-intro">本次闭卷共 6 题，第 2–6 题以证明为主，也有计算。下列练习按课堂记录选配，原卷题号和分值沿用 2025—2026 学年第 1 学期试卷。</p>
  <ol class="review-list">
    ${review.map((item, index) => `<li>
      <h3><span>第 ${index + 1} 题</span> ${escape(item.title)}</h3>
      <p>${escape(item.scope)}</p>
      <dl>
        <dt>练习</dt><dd>${links(item.practice, exerciseHref)}</dd>
        <dt>依据</dt><dd>${links(item.theory, theoryHref)}</dd>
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
  const group = paperNumber ? groups[2] : assignment ? groups[0] : groups[1];
  return {
    filename,
    number,
    group,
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
  const past = exercises.filter((exercise) => exercise.paperNumber);
  if (past.map((exercise) => exercise.paperNumber).join() !== "1,2,3,4,5,6,7") {
    throw new Error("往年原题须按原卷第 1 至 7 题排列。");
  }

  // Use the same subsection anchors for the web book and the EPUB.
  const units = new Set(exercises.map((exercise) => exercise.number));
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
  for (const item of review) {
    for (const key of Object.values(item.practice)) {
      if (!units.has(key)) throw new Error(`复习目录「${item.title}」缺少单元 ${key}。`);
    }
    for (const key of Object.values(item.theory)) {
      if (!subsections.has(key)) throw new Error(`复习目录「${item.title}」缺少数学依据 ${key}。`);
    }
  }
  return exercises;
}
