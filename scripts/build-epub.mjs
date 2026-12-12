import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tex } from "@mdit/plugin-tex";
import { strToU8, zipSync } from "fflate";
import MarkdownIt from "markdown-it";
import { bookTitle, displayNumber, groups, pastPaper, readBook, renderReview, renderSummary } from "./book-content.mjs";
import { createEpubMath } from "./epub-math.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const title = `${bookTitle} · 习题复习册`;
const identifier = "urn:uuid:c42b3bf2-b54d-4a74-a08d-dac7b9374019";
const language = "zh-CN";
const xml = '<?xml version="1.0" encoding="UTF-8"?>';
const { render, images } = createEpubMath();
const markdown = new MarkdownIt({ xhtmlOut: true }).use(tex, { delimiters: "all", render });
const escape = markdown.utils.escapeHtml;
const entryHref = (number) => `exercises-${number}.xhtml`;
const label = (entry) => `${displayNumber(entry)} ${entry.title}`;
const paperLabel = (entry) => `往年原题 · 第 ${entry.paperNumber} 题`;

function xhtml(pageTitle, content) {
  return `${xml}
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${language}" xml:lang="${language}">
<head>
  <title>${escape(pageTitle)}</title>
  <link rel="stylesheet" type="text/css" href="book.css" />
</head>
<body>
${content}
</body>
</html>
`;
}

function entryList(entries) {
  return `<ol class="unit-list">${entries.map((entry) => {
    const badge = entry.paperNumber ? `（${paperLabel(entry)}）` : "";
    return `<li><a href="${entryHref(entry.number)}">${escape(label(entry) + badge)}</a></li>`;
  }).join("\n")}</ol>`;
}

function exerciseBody(exercise, summary) {
  const source = exercise.assignment
    ? `作业 ${exercise.assignment} · ${exercise.reference}`
    : exercise.reference;
  const sectionText = ["题目", "解答"].map((section) => `<section>
  <h2>${section}</h2>
  ${markdown.render(exercise.sections[section], exercise).trim()}
</section>`).join("\n");
  const summaryLink = summary
    ? `<a href="${entryHref(summary.number)}">${escape(label(summary))}</a> · `
    : "";
  const topic = exercise.topic
    ? `<p class="metadata"><strong>${exercise.paperNumber ? "本次对应" : "考点"}</strong> ${markdown.renderInline(exercise.topic, exercise)}</p>\n`
    : "";

  return `<p class="metadata"><strong>来源</strong> ${markdown.renderInline(source, exercise)}</p>
  ${topic}<p class="related">${summaryLink}<a href="foundations-${exercise.number}.xhtml">本题依据原文</a></p>
${sectionText}`;
}

function readingPage(entry, summaries) {
  const paperLink = entry.paperNumber ? ' · <a href="review.xhtml#past">原卷目录</a>' : "";
  const body = entry.topics
    ? renderSummary(entry, escape, entryHref)
    : exerciseBody(entry, summaries.find((summary) => summary.group === entry.group));
  return xhtml(label(entry), `<article>
<header>
  <p class="metadata"><a href="review.xhtml#${entry.group.id}">${escape(entry.group.name)}</a>${paperLink}</p>
  <h1>${escape(label(entry))}</h1>
</header>
${body}
</article>`);
}

function packageDocument(pages, stylesheet, modified) {
  const manifest = [...pages.map(({ href, id }) =>
    `<item id="${id}" href="${href}" media-type="application/xhtml+xml"${id === "nav" ? ' properties="nav"' : ""} />`,
  ), `<item id="css" href="${stylesheet}" media-type="text/css" />`,
  ...[...images.keys()].map((href, index) =>
    `<item id="formula-${index + 1}" href="${escape(href)}" media-type="image/svg+xml" />`,
  )];
  return `${xml}
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id" xml:lang="${language}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="book-id">${identifier}</dc:identifier>
    <dc:title>${escape(title)}</dc:title>
    <dc:language>${language}</dc:language>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    ${manifest.join("\n    ")}
  </manifest>
  <spine>
    ${pages.filter(({ id }) => id !== "nav").map(({ id, linear }) =>
      `<itemref idref="${id}"${linear === false ? ' linear="no"' : ""} />`,
    ).join("\n    ")}
  </spine>
</package>
`;
}

const { exercises, summaries, entries } = await readBook(join(root, "content"), markdown);
const pages = [
  {
    id: "title",
    href: "title.xhtml",
    content: xhtml(title, `<section class="title-page" epub:type="titlepage">
  <p class="subtitle">习题复习册</p>
  <h1>${bookTitle}</h1>
  <p>按本次六道考题编排，每章末尾汇总数学依据。</p>
  <ul><li><a href="review.xhtml">按题号复习</a></li>
  <li><a href="review.xhtml#past">往年原题</a></li>
  <li><a href="${entryHref(entries[0].number)}">从第一节开始</a></li></ul>
</section>`),
  },
  {
    id: "nav",
    href: "nav.xhtml",
    content: xhtml("目录", `<nav epub:type="toc" id="toc">
  <h1>目录</h1>
  <ol><li><a href="review.xhtml">按题号复习</a></li>
  <li><a href="review.xhtml#past">往年原题</a></li>
  ${groups.map((group) =>
    `<li><span>${escape(group.name)}</span>${entryList(entries.filter((entry) => entry.group === group))}</li>`,
  ).join("\n")}</ol>
</nav>`),
  },
  {
    id: "review",
    href: "review.xhtml",
    content: xhtml("按题号复习", `<h1>按题号复习</h1>
${renderReview(summaries, escape, entryHref)}
<section id="past">
  <h2>往年原题</h2>
  <p>2025—2026 学年第 1 学期 · 共 100 分</p>
  <ol class="unit-list">${pastPaper(exercises).map((exercise) =>
    `<li${exercise.group.id === "appendix" ? ' id="appendix"' : ""}><a href="${entryHref(exercise.number)}">${escape(paperLabel(exercise))} · ${escape(exercise.title)}</a></li>`,
  ).join("\n")}</ol>
</section>`),
  },
  ...entries.map((entry) => ({
    id: `exercises-${entry.number}`,
    href: entryHref(entry.number),
    content: readingPage(entry, summaries),
  })),
  ...exercises.map((exercise) => ({
    id: `foundations-${exercise.number}`,
    href: `foundations-${exercise.number}.xhtml`,
    linear: false,
    content: xhtml(`数学依据 · ${label(exercise)}`, `<article>
  <h1>${escape(label(exercise))}</h1>
  <p class="related"><a href="${entryHref(exercise.number)}">返回本题与解答</a></p>
  <h2>数学依据原文</h2>
  ${exercise.foundations}
</article>`),
  })),
];

const modified = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
const stylesheet = "book.css";
const container = `${xml}
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="EPUB/book.opf" media-type="application/oebps-package+xml" /></rootfiles>
</container>
`;
const archive = zipSync({
  mimetype: [strToU8("application/epub+zip"), { level: 0 }],
  "META-INF/container.xml": strToU8(container),
  "EPUB/book.opf": strToU8(packageDocument(pages, stylesheet, modified)),
  [`EPUB/${stylesheet}`]: new Uint8Array(await readFile(join(root, "src", "epub.css"))),
  ...Object.fromEntries(pages.map(({ href, content }) => [`EPUB/${href}`, strToU8(content)])),
  ...Object.fromEntries([...images].map(([href, content]) => [`EPUB/${href}`, strToU8(content)])),
}, { level: 6 });

const output = join(root, "dist", "book1.epub");
const temporary = `${output}.${process.pid}.tmp`;
await mkdir(dirname(output), { recursive: true });
await writeFile(temporary, archive);
await rename(temporary, output);
console.log(`已生成 dist/book1.epub，含 ${exercises.length} 个习题单元、${summaries.length} 个章末小节和 ${images.size} 个公式图。`);
