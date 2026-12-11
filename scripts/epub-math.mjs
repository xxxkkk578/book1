import { createHash } from "node:crypto";
import { liteAdaptor } from "@mathjax/src/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "@mathjax/src/js/handlers/html.js";
import { TeX } from "@mathjax/src/js/input/tex.js";
import "@mathjax/src/js/input/tex/ams/AmsConfiguration.js";
import "@mathjax/src/js/input/tex/base/BaseConfiguration.js";
import { mathjax } from "@mathjax/src/js/mathjax.js";
import { SVG } from "@mathjax/src/js/output/svg.js";
import "@mathjax/src/js/util/asyncLoad/esm.js";

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const svgOutput = new SVG({
  fontCache: "none",
  linebreaks: { inline: false },
});
// Load SVG paths from the installed font before the synchronous Markdown callbacks.
await svgOutput.font.loadDynamicFiles();

const svgUnitsPerEm = 1000;
const pixelsPerEm = 16;
const rounded = (value) => Number(value.toFixed(4));
const em = (units) => rounded(units / svgUnitsPerEm);

function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stripMathJaxData(node) {
  for (const { name } of adaptor.allAttributes(node)) {
    if (name.startsWith("data-")) adaptor.removeAttribute(node, name);
  }
  for (const child of adaptor.childNodes(node)) stripMathJaxData(child);
}

function svgMetrics(svg) {
  const viewBox = adaptor.getAttribute(svg, "viewBox")?.split(/\s+/).map(Number);
  const [, top, width, height] = viewBox ?? [];
  if (viewBox?.length !== 4 || !viewBox.every(Number.isFinite) || width <= 0 || height <= 0) {
    throw new Error("SVG 缺少有效的宽度和高度");
  }
  return { width: em(width), height: em(height), baseline: em(-(top + height)) };
}

export function createEpubMath() {
  const input = new TeX({
    packages: ["base", "ams"],
    formatError(_jax, error) { throw error; },
  });
  const document = mathjax.document("", { InputJax: input, OutputJax: svgOutput });
  const images = new Map();
  const fragments = new Map();

  function render(formula, displayMode, { filename } = {}) {
    const source = formula.trim();
    const alt = source.replace(/\s+/g, " ");
    const key = (displayMode ? "display" : "inline") + "\0" + source;
    const cached = fragments.get(key);
    if (cached !== undefined) return cached;

    try {
      const result = document.convert(source, { display: displayMode });
      const [svg] = adaptor.childNodes(result);
      if (adaptor.childNodes(result).length !== 1 || adaptor.kind(svg) !== "svg") {
        throw new Error("公式未生成单个 SVG");
      }
      if (adaptor.tags(svg, "text").length) {
        throw new Error("公式含有需要设备字体绘制的字符，请将这些文字移入正文");
      }

      const { width, height, baseline } = svgMetrics(svg);
      stripMathJaxData(svg);
      for (const attribute of ["style", "role", "focusable"]) adaptor.removeAttribute(svg, attribute);
      adaptor.setAttribute(svg, "width", String(rounded(width * pixelsPerEm)));
      adaptor.setAttribute(svg, "height", String(rounded(height * pixelsPerEm)));

      const digest = createHash("sha256").update(key).digest("hex").slice(0, 24);
      const path = "math/formula-" + digest + ".svg";
      const attributes = 'src="' + path + '" alt="' + escapeAttribute(alt) + '"';
      const widthStyle = "width:" + width + "em;max-width:100%;";
      const fragment = displayMode
        ? '<div class="math-display"><img ' + attributes + ' style="' + widthStyle + '" /></div>'
        : '<img class="math-inline" ' + attributes + ' style="' + widthStyle
            + "height:auto;vertical-align:" + baseline + 'em;" />';
      images.set(path, adaptor.serializeXML(svg));
      fragments.set(key, fragment);
      return fragment;
    } catch (error) {
      throw new Error((filename ?? "公式") + " 的 EPUB 公式排版失败（" + alt + "）："
        + (error.message ?? String(error)), { cause: error });
    }
  }

  return { render, images };
}
