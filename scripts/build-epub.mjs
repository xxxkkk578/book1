import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tex } from "@mdit/plugin-tex";
import { strToU8, zipSync } from "fflate";
import MarkdownIt from "markdown-it";
import { bookTitle, displayNumber, groups, readExercises, renderReview } from "./book-content.mjs";
import { createEpubMath } from "./epub-math.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const title = `${bookTitle} · 习题复习册`;
const identifier = "urn:uuid:c42b3bf2-b54d-4a74-a08d-dac7b9374019";
const language = "zh-CN";
const parts = [
  { id: "exercises", title: "习题与解答", sections: ["题目", "解答"] },
  { id: "foundations", title: "数学依据", sections: ["数学依据"] },
];
const xml = '<?xml version="1.0" encoding="UTF-8"?>';
const { render, images } = createEpubMath();
const markdown = new MarkdownIt({ xhtmlOut: true }).use(tex, { delimiters: "all", render });
const escape = markdown.utils.escapeHtml;
const filename = (part, exercise) => `${part.id}-${exercise.number}.xhtml`;
const label = (exercise) =>
  `${exercise.paperNumber ? "原卷 " : ""}${displayNumber(exercise)} ${exercise.title}`;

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

function exerciseList(part, exercises) {
  return `<ol>${exercises.map((exercise) =>
    `<li><a href="${filename(part, exercise)}">${escape(label(exercise))}</a></li>`,
  ).join("\n")}</ol>`;
}

function chapter(part, otherPart, exercise) {
  const source = [exercise.assignment, exercise.reference].filter(Boolean).join(" · ");
  const sectionText = part.sections.map((section) => `<section>
  <h2>${section}</h2>
  ${section === "数学依据" ? exercise.foundations : markdown.render(exercise.sections[section], exercise).trim()}
</section>`).join("\n");
  const related = part === parts[0] ? "查阅本题的数学依据" : "返回本题与解答";
  const topic = exercise.topic
    ? `<p class="metadata"><strong>${exercise.paperNumber ? "本次对应" : "考点"}</strong> ${markdown.renderInline(exercise.topic, exercise)}</p>\n`
    : "";

  return xhtml(label(exercise), `<article>
<header>
  <h1>${escape(label(exercise))}</h1>
  <p class="metadata"><strong>来源</strong> ${markdown.renderInline(source, exercise)}</p>
  ${topic}<p class="related"><a href="${filename(otherPart, exercise)}">${related}</a></p>
</header>
${sectionText}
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
    ${pages.filter(({ id }) => id !== "nav").map(({ id }) => `<itemref idref="${id}" />`).join("\n    ")}
  </spine>
</package>
`;
}

const exercises = await readExercises(join(root, "content"), markdown);
const pages = [
  {
    id: "title",
    href: "title.xhtml",
    content: xhtml(title, `<section class="title-page" epub:type="titlepage">
  <p class="subtitle">习题复习册</p>
  <h1>${bookTitle}</h1>
  <p>${groups.map((group) => `${group.name} ${exercises.filter((item) => item.group === group).length}`).join(" · ")}</p>
  <ul><li><a href="review.xhtml">按题号复习</a></li>
  ${parts.map((part) => `<li><a href="${part.id}.xhtml">${part.title}</a></li>`).join("\n")}</ul>
</section>`),
  },
  {
    id: "nav",
    href: "nav.xhtml",
    content: xhtml("目录", `<nav epub:type="toc" id="toc">
  <h1>目录</h1>
  <ol><li><a href="review.xhtml">按题号复习</a></li>
  ${parts.map((part) =>
    `<li><a href="${part.id}.xhtml">${part.title}</a>${exerciseList(part, exercises)}</li>`,
  ).join("\n")}</ol>
</nav>`),
  },
  {
    id: "review",
    href: "review.xhtml",
    content: xhtml("按题号复习", `<h1>按题号复习</h1>
${renderReview(
    escape,
    (unit) => `exercises-${unit}.xhtml`,
    (key) => `foundations-${key.split("-")[0]}.xhtml#theory-${key}`,
  )}`),
  },
  ...parts.flatMap((part, index) => [
    {
      id: part.id,
      href: `${part.id}.xhtml`,
      content: xhtml(part.title, `<h1>${part.title}</h1>
${groups.map((group) => `<section>
  <h2>${group.name}</h2>
  ${exerciseList(part, exercises.filter((exercise) => exercise.group === group))}
</section>`).join("\n")}`),
    },
    ...exercises.map((exercise) => ({
      id: `${part.id}-${exercise.number}`,
      href: filename(part, exercise),
      content: chapter(part, parts[1 - index], exercise),
    })),
  ]),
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
console.log(`已生成 dist/book1.epub，含 ${exercises.length} 个习题单元、${exercises.length} 个数学依据小节和 ${images.size} 个公式图。`);
