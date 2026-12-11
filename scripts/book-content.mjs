import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

export const bookTitle = "近代数学基础";
export const groups = [
  { id: "homework", name: "作业重点" },
  { id: "practice", name: "考点补练" },
];

const labels = ["题目", "解答", "数学依据"];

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
  return {
    filename,
    number,
    group: Number(number) <= 12 ? groups[0] : groups[1],
    title: tokens[titleAt + 1].content,
    assignment: readField("作业编号") || undefined,
    reference,
    topic: readField("考点"),
    sections,
  };
}

export async function readExercises(input, markdown) {
  const files = (await readdir(input)).filter((file) => /^\d{2}-.+\.md$/u.test(file)).sort();
  const expected = Array.from({ length: 16 }, (unused, index) =>
    String(index + 1).padStart(2, "0"),
  ).join();
  if (files.map((file) => file.slice(0, 2)).join() !== expected) {
    throw new Error("请在 content/ 中为 01 至 16 每题各放一份 Markdown 文件。");
  }

  return Promise.all(files.map((file) => readExercise(input, file, markdown)));
}
