import { readFile } from "node:fs/promises";
import { join } from "node:path";

export function renderStatement(pair, { conclusionFirst = false } = {}) {
  const condition = `<div class="test-row"><span>条件</span><p>${pair.条件}</p></div>`;
  const conclusion = `<div class="test-row result"><span>结论</span><p>${pair.结论}</p></div>`;
  return (conclusionFirst ? [conclusion, condition] : [condition, conclusion]).join("\n    ");
}

export async function readStatements(input, exercises, markdown) {
  const chapters = Map.groupBy(exercises, (e) => e.group.id.replace(/^chapter-/, ""));
  const statements = new Map();
  await Promise.all(Array.from(chapters, async ([chapter, units]) => {
    const filename = `statements/${chapter}.md`;
    const source = await readFile(join(input, filename), "utf8");
    const keys = new Set(units.flatMap((e) => e.keys));
    const inline = (text) => markdown.renderInline(text, { filename });
    for (const block of source.trim().replace(/\r\n/g, "\n").split(/\n[ \t]*\n+/)) {
      const [heading, ...lines] = block.split("\n");
      const key = heading.match(/^## (\d{2}-\d+)$/)?.[1];
      if (!keys.delete(key)) throw new Error(`${filename} 中的编号无效或重复：${heading}。`);
      const pairs = [];
      for (let i = 0; i < lines.length; i += 2) {
        const result = lines[i].match(/^结论：(.+)$/)?.[1];
        const condition = lines[i + 1]?.match(/^条件：(.+)$/)?.[1];
        if (!result || !condition) throw new Error(`${filename} 的 ${key} 须依次写出结论和条件。`);
        pairs.push({ 结论: inline(result), 条件: inline(condition) });
      }
      if (!pairs.length) throw new Error(`${filename} 的 ${key} 没有正文。`);
      statements.set(key, pairs);
    }
    if (keys.size) throw new Error(`${filename} 缺少数学依据 ${[...keys].join("、")}。`);
  }));
  return statements;
}

export function renderNote(note, pairs, markdown) {
  const { key, heading, body } = note;
  const parts = heading.match(/^(\d+)\. (?:\*\*(.+?)\*\*|([^（]+))(?:（(.+)）)?$/);
  if (!parts) throw new Error(`数学依据 ${key} 的标题格式有误。`);
  const [, number, bold, plain, source] = parts;
  const title = markdown.renderInline(bold ?? plain);
  return `<section class="statement" aria-labelledby="theory-${key}">
    <h3 id="theory-${key}"><span>${number}.</span> ${title}</h3>
    ${pairs.map((pair) => `<div class="statement-pair">${renderStatement(pair)}</div>`).join("\n")}${source ? `
    <p class="statement-source">${markdown.renderInline(source)}</p>` : ""}
    <details class="statement-notes">
      <summary><span class="toggle-mark" aria-hidden="true"></span>查看原文与说明</summary>
      <div class="prose">${body}</div>
    </details>
  </section>`;
}
