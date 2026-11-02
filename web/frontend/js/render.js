// Syntax highlighting for C/C++/shell and a minimal markdown renderer (enough for ANSWERS.md and the theory files).
import { esc } from "./core.js";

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

// ---------- minimal markdown (enough for ANSWERS.md / drills.md)
const ITEM = /^\s*([-*]|\d+\.) /;
const indent = l => l.match(/^\s*/)[0].length;
// One list block. Items indented deeper than the first one form a nested list inside the item above them;
// other indented lines continue the item's text.
function list(lines) {
  const base = indent(lines[0]), items = [];
  for (const l of lines) {
    if (indent(l) <= base && ITEM.test(l)) items.push({ text: l.replace(ITEM, ""), sub: [] });
    else if (!items.length) continue;
    else if (ITEM.test(l) || items[items.length - 1].sub.length) items[items.length - 1].sub.push(l);
    else items[items.length - 1].text += " " + l.trim();
  }
  const t = /^\s*\d+\. /.test(lines[0]) ? "ol" : "ul";
  return `<${t}>${items.map(x => `<li>${inline(x.text)}${x.sub.length ? list(x.sub) : ""}</li>`).join("")}</${t}>`;
}
export function inline(s) {
  return s.split(/(`[^`]*`)/).map((part, i) => {
    if (i % 2) return `<code>${esc(part.slice(1, -1))}</code>`;
    return esc(part)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g, "<u>$1</u>")   // <u>underline</u>: the one HTML tag allowed (text is escaped first)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" title="$1" loading="lazy">')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }).join("");
}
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
// base: folder of the markdown file inside data/source (e.g. "theory/aws"), so that ![alt](images/x.png) is found
// next to the file, as in VS Code's preview; the server serves those files under /media/.
const mediaUrl = (base, src) => /^([a-z]+:|\/)/i.test(src) ? src : `/media/${encodeURI(base)}/${src}`;
export function md(src, base) {
  const html = mdBlocks(src);
  return base == null ? html : html.replace(/<img src="([^"]+)"/g, (_, s) => `<img src="${mediaUrl(base, s)}"`);
}
function mdBlocks(src) {
  const L = src.split("\n");
  let html = "", i = 0;
  const isBlock = l => /^(```|#{1,6} |\s*[-*] |\d+\. |> |\|)/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (l.startsWith("```")) {
      const lang = l.slice(3).trim(), buf = [];
      for (i++; i < L.length && !L[i].startsWith("```"); i++) buf.push(L[i]);
      i++;
      const body = buf.join("\n");
      if (lang === "flow") { html += flow(buf); continue; }
      html += `<pre><code>${["c", "cpp", "sh", "bash"].includes(lang) ? highlight(body, lang === "bash" ? "sh" : lang) : esc(body)}</code></pre>`;
    } else if (/^#{1,6} /.test(l)) {
      const n = Math.min(l.match(/^#+/)[0].length + 1, 6);
      html += `<h${n}>${inline(l.replace(/^#+ /, ""))}</h${n}>`; i++;
    } else if (ITEM.test(l)) {
      const block = [];
      // Blank lines between items keep the list going (a "loose" list), as long as the next line is an item of the
      // same kind (- or 1.) or an indented continuation; otherwise the blank line ends the list.
      const ordered = s => /^\s*\d+\. /.test(s);
      const nextLine = j => { while (j < L.length && !L[j].trim()) j++; return L[j]; };
      while (i < L.length) {
        const n = !L[i].trim() && block.length ? nextLine(i) : null;
        if (ITEM.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && block.length)) block.push(L[i++]);
        else if (n !== null && n !== undefined && ((ITEM.test(n) && ordered(n) === ordered(block[0])) || /^\s{2,}\S/.test(n))) i++;
        else break;
      }
      html += list(block);
    } else if (l.startsWith(">")) {
      const buf = [];
      while (i < L.length && L[i].startsWith(">")) buf.push(L[i++].replace(/^> ?/, ""));
      html += `<blockquote>${mdBlocks(buf.join("\n"))}</blockquote>`;
    } else if (l.startsWith("|")) {
      const rows = [];
      while (i < L.length && L[i].startsWith("|")) rows.push(L[i++]);
      const cells = r => r.replace(/^\||\|$/g, "").split("|").map(c => inline(c.trim()));
      const body = rows.filter((r, k) => !(k === 1 && /^[|\s:-]+$/.test(r)));
      html += '<div class="tbl-wrap"><table>' + body.map((r, k) => `<tr>${cells(r).map(c => k ? `<td>${c}</td>` : `<th>${c}</th>`).join("")}</tr>`).join("") + "</table></div>";
    } else if (!l.trim()) {
      i++;
    } else {
      const buf = [];
      while (i < L.length && L[i].trim() && !isBlock(L[i])) buf.push(L[i++]);
      // A line break in the file is a line break on the page (like GitHub comments); a blank line starts a new paragraph
      html += `<p>${buf.map(inline).join("<br>")}</p>`;
    }
  }
  return html;
}
