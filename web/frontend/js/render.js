// Syntax highlighting for C/C++/shell, and markdown: markdown-it (the parser of VS Code's preview) + what this site adds.
import { esc } from "./core.js";
import katex from "../vendor/katex/katex.js";
import "../vendor/markdown-it/markdown-it.min.js";   // a plain script: it sets globalThis.markdownit

// ---------- code highlighting
const KW = new Set(("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false nullptr class public private protected virtual override final template typename namespace using new delete this operator friend explicit noexcept constexpr try catch throw std size_t uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t pid_t ssize_t mutable static_cast dynamic_cast reinterpret_cast const_cast decltype NULL").split(" "));
export function highlight(code, lang) {
  if (lang === "sh" || lang === "make") {
    return code.split("\n").map(l => {
      const i = l.search(/(^|\s)#/);
      return i < 0 ? esc(l) : esc(l.slice(0, i)) + `<span class="c">${esc(l.slice(i))}</span>`;
    }).join("\n");
  }
  const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(^[ \t]*#[^\n]*)|\b(0x[\da-fA-F]+[uUlL]*|\d[\d.]*[uUlLfF]*)\b|\b([A-Za-z_]\w*)\b/gm;
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const [t] = m;
    if (m[1]) out += `<span class="c">${esc(t)}</span>`;
    else if (m[2]) out += `<span class="s">${esc(t)}</span>`;
    else if (m[3]) out += `<span class="p">${esc(t)}</span>`;
    else if (m[4]) out += `<span class="n">${esc(t)}</span>`;
    else out += KW.has(t) ? `<span class="k">${t}</span>` : esc(t);
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
export const langOf = f => f.endsWith(".md") ? "md" : f.endsWith("Makefile") ? "make" : "c";

// ---------- markdown: CommonMark + tables, ~~strike~~ and bare links from markdown-it. Added here: formulas, - [ ] task
// lists, ```flow, image widths and a few HTML tags. Any other HTML is shown as text (Box<int> must stay readable).
const mdi = globalThis.markdownit({ html: false, linkify: true });
mdi.linkify.set({ fuzzyLink: false, fuzzyEmail: false });   // only https://…: "main.py" or "a.sh" is a file, not a site

// LaTeX, with the same delimiters as VS Code's preview: $inline$ and $$display$$. A lone $ stays text: the opening $ has
// no space after it, the closing one no space before it and no digit after it ("$5 and $10"). A bad formula shows in red.
const math = (tex, displayMode) => katex.renderToString(tex, { displayMode, throwOnError: false, errorColor: "var(--bad)", strict: "ignore" });
const MATH = /\$\$([^`]+?)\$\$|\$(?![\s$])((?:\\[^`]|[^$`\\])+?)(?<!\s)\$(?![\d$])/y;
mdi.inline.ruler.before("escape", "math", (state, silent) => {
  if (state.src[state.pos] !== "$" || state.src[state.pos - 1] === "$") return false;
  MATH.lastIndex = state.pos;
  const m = MATH.exec(state.src);
  if (!m || MATH.lastIndex > state.posMax) return false;
  if (!silent) Object.assign(state.push("math", "", 0), { content: m[1] ?? m[2], meta: { display: m[1] !== undefined } });
  state.pos = MATH.lastIndex;
  return true;
});
// A block that starts with $$ and ends at the first line ending in $$ (no blank line inside)
mdi.block.ruler.before("fence", "math_block", (state, start, end, silent) => {
  const line = k => state.src.slice(state.bMarks[k] + state.tShift[k], state.eMarks[k]).trim();
  if (!line(start).startsWith("$$")) return false;
  let k = start;
  while (!(line(k).endsWith("$$") && (k > start || line(k).length > 4)))
    if (++k >= end || !line(k) || state.sCount[k] < state.blkIndent) return false;
  if (silent) return true;
  const tex = Array.from({ length: k - start + 1 }, (_, j) => line(start + j)).join("\n").slice(2, -2);
  Object.assign(state.push("math", "", 0), { block: true, content: tex, meta: { display: true }, map: [start, k + 1] });
  state.line = k + 1;
  return true;
}, { alt: ["paragraph", "blockquote", "list"] });
mdi.renderer.rules.math = (tokens, i) => math(tokens[i].content, tokens[i].meta.display);

// The HTML tags allowed in the text: <br> (a new line inside a table cell) and <u> <sub> <sup> <kbd> <mark> with their closing tag
mdi.inline.ruler.before("html_inline", "tags", (state, silent) => {
  if (state.src[state.pos] !== "<") return false;
  const rest = state.src.slice(state.pos, state.posMax), br = /^<br\s*\/?>/i.exec(rest);
  if (br) {
    if (!silent) state.push("hardbreak", "br", 0);
    state.pos += br[0].length;
    return true;
  }
  const m = /^<(u|sub|sup|kbd|mark)>([\s\S]+?)<\/\1>/.exec(rest);
  if (!m) return false;
  if (!silent) {
    const { pos, posMax } = state, from = pos + m[1].length + 2;
    state.push("tag_open", m[1], 1);
    Object.assign(state, { pos: from, posMax: from + m[2].length });
    state.md.inline.tokenize(state);
    state.push("tag_close", m[1], -1);
    Object.assign(state, { pos, posMax });
  }
  state.pos += m[0].length;
  return true;
});

// "- [ ] text" / "- [x] text" → a check box (read-only). Line breaks: a line break in the file is a line break on the page
// (like GitHub comments), except inside a list item, where a long point may be wrapped in the file.
mdi.core.ruler.after("inline", "site", state => {
  let depth = 0, item = null;
  for (const t of state.tokens) {
    if (t.type === "list_item_open") { depth++; item = t; }
    else if (t.type === "list_item_close") { depth--; item = null; }
    else if (t.type === "inline") {
      const first = t.children[0], box = item && first?.type === "text" && /^\[([ xX])\]\s+/.exec(first.content);
      if (box) {
        first.content = first.content.slice(box[0].length);
        item.attrJoin("class", "task");
        t.children.unshift(Object.assign(new state.Token("checkbox", "input", 0), { meta: { on: box[1] !== " " } }));
      }
      item = null;
      if (!depth && !state.inlineMode) for (const c of t.children) if (c.type === "softbreak") c.type = "hardbreak";
    }
  }
});
mdi.renderer.rules.checkbox = (tokens, i) => `<input type="checkbox" disabled${tokens[i].meta.on ? " checked" : ""}>`;

// One level down: the page title is the h2, so "# " → h2, "### " → h4 (numbered by theory.js). "######" has no tag left: h6.deep
for (const k of ["heading_open", "heading_close"]) mdi.renderer.rules[k] = (tokens, i, opts, env, self) => {
  tokens[i].tag = `h${Math.min(tokens[i].markup === "-" ? 3 : tokens[i].markup === "=" ? 2 : tokens[i].markup.length + 1, 6)}`;
  if (k === "heading_open" && tokens[i].markup.length === 6) tokens[i].attrSet("class", "deep");
  return self.renderToken(tokens, i, opts);
};
// "> **Definition (vector).** …" → a block set off like in a textbook (.env): the quote starts with bold text ending in "." or ":"
mdi.renderer.rules.blockquote_open = (tokens, i, opts, env, self) => {
  const c = (tokens[i + 2]?.children || []).filter(t => t.type !== "text" || t.content), end = c.findIndex(t => t.type === "strong_close");
  if (c[0]?.type === "strong_open" && /[.:]$/.test(c[end - 1]?.content || "")) tokens[i].attrJoin("class", "env");
  return self.renderToken(tokens, i, opts);
};
// ✅ ❌ in the text → plain marks in the colors of the page
mdi.renderer.rules.text = (tokens, i) => esc(tokens[i].content)
  .replace(/✅/g, '<span class="yes">✓</span>').replace(/❌/g, '<span class="no">✗</span>');
mdi.renderer.rules.table_open = () => '<div class="tbl-wrap"><table>';
mdi.renderer.rules.table_close = () => "</table></div>";
mdi.renderer.rules.link_open = (tokens, i, opts, env, self) => {
  tokens[i].attrSet("target", "_blank");
  tokens[i].attrSet("rel", "noopener");
  return self.renderToken(tokens, i, opts);
};
mdi.renderer.rules.fence = (tokens, i) => {
  const body = tokens[i].content.replace(/\n$/, ""), lang = tokens[i].info.trim().split(/\s+/)[0];
  if (lang === "flow") return flow(body.split("\n"));
  return `<pre><code>${["c", "cpp", "sh", "bash"].includes(lang) ? highlight(body, lang === "bash" ? "sh" : lang) : esc(body)}</code></pre>`;
};
// ![caption|400](x.png) or ![caption|60%](x.png): width in pixels or as a share of the text width; the height follows.
// The path is relative to the markdown file (env.base), as in VS Code's preview; the server serves it under /media/.
let mediaVersion = "";   // changes when an image file changes, so that the browser loads it again (live.js)
export const setMediaVersion = v => { mediaVersion = v; };
const mediaUrl = (base, src) => base == null || /^([a-z]+:|\/)/i.test(src) ? src
  : `/media/${encodeURI(base)}/${src}${mediaVersion && "?v=" + mediaVersion}`;
mdi.renderer.rules.image = (tokens, i, opts, env) => {
  const [, alt, width] = /^([\s\S]*?)(?:\|(\d+%?))?$/.exec(tokens[i].content);
  return `<img src="${esc(mediaUrl(env.base, tokens[i].attrGet("src")))}" alt="${esc(alt)}" title="${esc(tokens[i].attrGet("title") || alt)}"${width ? ` width="${width}"` : ""} loading="lazy">`;
};
// Text of one line (a question, an option): no paragraph around it
export const inline = s => mdi.renderInline(s);
// base: folder of the markdown file inside data/source (e.g. "theory/aws"), to find its images
export const md = (src, base) => mdi.render(src, { base });
// ```flow block: one step per line → numbered boxes joined by arrows, laid out in "snake" order so every arrow points
// at the next step (row 1 goes →, ↓ to row 2, row 2 goes ←…). Two layouts are computed: up to 4 columns for a wide
// box and 2 columns for a medium one; CSS picks one with a container query (and falls back to a single column).
// A leading "1." or "-" on a line is ignored, so the block also reads well in VS Code's preview.
function snake(k, n, cols) {
  const r = Math.floor(k / cols), c = k % cols;
  const dir = k === n - 1 ? "end" : (k + 1) % cols === 0 ? "down" : r % 2 ? "left" : "right";
  return { r: r + 1, c: r % 2 ? cols - c : c + 1, dir };
}
function flow(lines) {
  const steps = lines.map(l => l.trim().replace(/^(\d+[.)]|[-*])\s+/, "")).filter(Boolean);
  const n = steps.length, wide = Math.min(n, 4), mid = Math.min(n, 2);
  const boxes = steps.map((t, k) => {
    const a = snake(k, n, wide), b = snake(k, n, mid);
    return `<div class="flow-step a-${a.dir} b-${b.dir}" style="--r:${a.r};--c:${a.c};--r2:${b.r};--c2:${b.c}">` +
      `<span class="flow-n">${k + 1}</span><span>${inline(t)}</span></div>`;
  });
  return `<div class="flow-wrap"><div class="flow" style="--cols:${wide};--cols2:${mid}">${boxes.join("")}</div></div>`;
}
