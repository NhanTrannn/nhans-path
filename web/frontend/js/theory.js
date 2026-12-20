// Theory: the index (a syllabus of every topic and its sections) and the page of one topic.
import { $, currentTopic, h, mediaBase, ROOT, saveStore, set, setHash, store, TOPICS } from "./core.js";
import { md } from "./render.js";
import { foldGroup, hueStyle, openTopics, renderNav, subGroups, subKey, theoryBanner, topicGroups, topicHue } from "./nav.js";
import { startQuiz } from "./quiz.js";

// ---------- theory
export const qStore = () => (store.__quiz ||= {});
export function qStats(qs) {
  let done = 0, wrong = 0;
  for (const q of qs) { const s = qStore()[q.id]; if (s) { done++; if (!s.last) wrong++; } }
  return { done, wrong, total: qs.length };
}

// Topics opened at least once, so the index can show what is left to read
const readStore = () => (store.__read ||= {});
export const isRead = t => !!readStore()[t.id];
// Where reading stopped, {theory: {id, sec}, lab, kind}, for "Continue" on the Overview page and Resume in the top bar
const lastStore = () => (store.__last ||= {});

// "### " sections of a topic with their "#### " parts, code blocks skipped (same split as sections() in web/backend/db.py)
const plain = s => s.replace(/`([^`]*)`/g, "$1").replace(/\*\*?([^*]+)\*\*?/g, "$1").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").trim();
export function outline(t) {
  if (t._outline) return t._outline;
  const out = [];
  let fence = false;
  for (const line of t.theory.split("\n")) {
    if (line.startsWith("```")) fence = !fence;
    else if (fence) continue;
    else if (line.startsWith("### ")) out.push({ title: plain(line.slice(4)), parts: [] });
    else if (line.startsWith("#### ") && out.length) out.at(-1).parts.push(plain(line.slice(5)));
  }
  return (t._outline = out);
}
export const roman = n => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
const quizTopic = t => startQuiz({ topics: [t.id], count: "all", filter: "all" });

// Theory index: a syllabus — groups numbered like chapters, each topic with its sections, open any of them in any order
export function showTheoryIndex() {
  set({ mode: "theory", currentTopic: null });
  setHash("theory");
  renderNav();
  if (!TOPICS.length) { $("#main").replaceChildren(h("div", { class: "narrow" }, theoryBanner())); return; }
  const nRead = TOPICS.filter(isRead).length;
  const topic = (t, no) => {
    const secs = outline(t), read = isRead(t);
    return h("li", { class: "syl-topic" },
      h("div", { class: "syl-row" },
        h("span", { class: "no" }, no),
        h("a", { class: "syl-title", href: "#theory/" + t.id, onclick: e => { e.preventDefault(); showTopic(t.id); } }, t.title),
        h("span", { class: "meta" }, `${secs.length} section${secs.length === 1 ? "" : "s"} · ${t.questions.length} questions`),
        h("span", { class: "rd" + (read ? " yes" : "") }, read ? "✓ read" : "not read"),
        t.questions.length ? h("button", { class: "small", title: "Quiz this topic", onclick: () => quizTopic(t) }, "Quiz") : null),
      secs.length ? h("div", { class: "syl-secs" }, secs.map((s, i) =>
        h("a", { href: "#theory/" + t.id, onclick: e => { e.preventDefault(); showTopic(t.id, String(i)); } }, `${roman(i + 1)}. ${s.title}`))) : null);
  };
  // Numbers: 9.1 for a topic or a subfolder of group 9, 9.1.1 for a topic inside that subfolder
  const numbered = (topics, no) => {
    let n = 0;
    return subGroups(topics).map(s => !s.name ? s.topics.map(t => topic(t, `${no}.${++n}`))
      : h("li", { class: "syl-sub" },
        h("div", { class: "syl-row" }, h("span", { class: "no" }, `${no}.${++n}`), h("h4", {}, s.name),
          h("span", { class: "rd" }, `${s.topics.filter(isRead).length}/${s.topics.length} read`)),
        h("ol", { class: "syl-list" }, s.topics.map((t, i) => topic(t, `${no}.${n}.${i + 1}`)))));
  };
  $("#main").replaceChildren(h("div", { class: "narrow" },
    h("div", { class: "eyebrow" }, `${TOPICS.length} topics · ${nRead} read`),
    h("div", { class: "title-row" }, h("h2", {}, "Theory")),
    h("p", { class: "lead" }, "Every topic and its sections, grouped like the quiz. Open any of them in any order; while you read, the sidebar shows the sections of the topic."),
    topicGroups().map((g, gi) => {
      const left = g.topics.find(t => !isRead(t));
      return h("section", { class: "group-sec", style: hueStyle(topicHue(g.topics[0])) },
        h("div", { class: "group-head" },
          h("span", { class: "sw" }),
          h("h3", {}, `${gi + 1}. ${g.name}`),
          h("span", { class: "muted" }, `${g.topics.filter(isRead).length}/${g.topics.length} read`),
          h("span", { style: "flex:1" }),
          left ? h("button", { class: "small", onclick: () => showTopic(left.id) }, "Next unread →") : null),
        h("ol", { class: "syl-list" }, numbered(g.topics, String(gi + 1))));
    })));
  $("#main").scrollTop = 0;
}

// Outline numbering (rules in data/README.md): "### " → I, II…; "#### " → 1, 2… inside it; "##### " → 1.1, 1.2… inside that;
// a list right under a "### " counts 1, 2…, a list under a "#### " counts a, b… (nested lists go one level deeper, see CSS)
const ROMAN = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
// The number goes in front of the heading; ids "sec-I" / "sec-I-J" are what the sidebar links to
const label = (el, num, id) => { el.id = id; el.prepend(h("span", { class: "num" }, num)); };
function numberOutline(body) {
  let part = 0, sec = 0, sub = 0;
  for (const el of body.children) {
    if (el.tagName === "H4") { part++; sec = sub = 0; label(el, roman(part), `sec-${part - 1}`); }
    else if (el.tagName === "H5") { sec++; sub = 0; label(el, String(sec), part ? `sec-${part - 1}-${sec - 1}` : ""); }
    else if (el.tagName === "H6" && sec && el.className !== "deep") el.prepend(h("span", { class: "num" }, `${sec}.${++sub}`));
    else if (el.tagName === "UL" || el.tagName === "OL") el.classList.add(sec ? "lv-alpha" : "lv-num");
  }
}

// A section picked in the sidebar (or opened by a link) stays highlighted until the user scrolls by hand:
// near the end of a topic the page cannot scroll it up to the reading line, so spy() alone would pick a later one
let pinned = null;
for (const ev of ["wheel", "touchstart", "mousedown", "keydown"]) addEventListener(ev, () => { pinned = null; }, { passive: true });

// Scroll to a section ("3") or a part ("3-1") of the topic on screen
export function scrollToSection(key, smooth = true) {
  const el = document.getElementById(`sec-${key}`);
  if (!el) return;
  pinned = key;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  spy();
}
// While scrolling: highlight in the sidebar the section / part being read, and remember it for the Overview page.
// The reading line sits 90px under the top of the page; during the last screen of scrolling it slides down to the
// bottom, so the short sections at the end of a topic (whose headings never reach the top) still get their turn.
function spy() {
  const main = $("#main"), heads = [...main.querySelectorAll(".theory .bd [id^='sec-']")];
  if (!heads.length) return;
  let key = pinned;
  if (key == null) {
    const box = main.getBoundingClientRect(), max = main.scrollHeight - main.clientHeight;
    const stretch = Math.min(max, main.clientHeight);
    const t = stretch > 0 ? Math.min(1, Math.max(0, 1 - (max - main.scrollTop) / stretch)) : 0;
    const line = box.top + 90 + t * (box.height - 130);
    key = "0";
    for (const el of heads) { if (el.getBoundingClientRect().top <= line) key = el.id.slice(4); else break; }
  }
  const sec = key.split("-")[0], nav = $("#nav");
  for (const el of nav.querySelectorAll(".tnode.here .sec")) el.classList.toggle("cur", el.dataset.k === sec);
  for (const el of nav.querySelectorAll(".tnode.here .prow")) el.classList.toggle("on", el.dataset.k === key);
  const last = lastStore().theory;
  if (last && last.sec !== key) { last.sec = key; saveStore(); }
}

// sec: "### " section to scroll to — an index (search results) or "I-J" for a "#### " part
export function showTopic(id, sec) {
  const t = TOPICS.find(x => x.id === id);
  if (!t) return showTheoryIndex();
  set({ mode: "theory", currentTopic: t });
  pinned = null;
  readStore()[t.id] = true;
  lastStore().theory = { id: t.id, sec: sec == null ? null : String(sec) };
  lastStore().kind = "theory";   // what the Resume button of the top bar goes back to
  saveStore();
  setHash("theory/" + t.id);
  openTopics.add(t.id);
  foldGroup(t.group || "Other", false);   // the topic being read is visible in the sidebar
  if (t.sub) foldGroup(subKey(t.group || "Other", t.sub), false);
  renderNav();
  const main = $("#main");
  main.replaceChildren(topicPage(t));
  main.scrollTop = 0;
  main.onscroll = spy;
  if (sec != null) scrollToSection(String(sec), false);
  spy();
}

// The topic on screen was edited (live.js): replace only the blocks that changed, so that the text being read stays where
// it is and the images do not load again
export function refreshTopic() {
  const t = TOPICS.find(x => x.id === currentTopic?.id);
  if (!t) return showTheoryIndex();
  set({ currentTopic: t });
  renderNav();
  const main = $("#main"), old = main.querySelector(".page.theory .bd"), page = topicPage(t), body = page.querySelector(".bd");
  if (!old || !body) return main.replaceChildren(page);
  const y = el => el.getBoundingClientRect().top, top = main.scrollTop, edge = y(main);
  const first = [...old.children].find(el => el.getBoundingClientRect().bottom > edge), was = first && y(first);
  const a = [...old.children], b = [...body.children], same = (p, q) => p && q && p.outerHTML === q.outerHTML;
  let i = 0, j = 0;
  while (same(a[i], b[i])) i++;
  while (j < Math.min(a.length, b.length) - i && same(a[a.length - 1 - j], b[b.length - 1 - j])) j++;
  const after = a[a.length - j] ?? null;
  for (const el of a.slice(i, a.length - j)) el.remove();
  for (const el of b.slice(i, b.length - j)) old.insertBefore(el, after);
  body.replaceWith(old);
  main.replaceChildren(page);
  main.scrollTop = top;
  if (first?.isConnected) main.scrollTop += y(first) - was;   // the edit was above the first block on screen
  spy();
}

function topicPage(t) {
  const st = qStats(t.questions), idx = TOPICS.indexOf(t), prev = TOPICS[idx - 1], next = TOPICS[idx + 1];
  const body = h("div", { class: "bd md", html: md(t.theory, mediaBase(t)) });
  numberOutline(body);
  return h("div", { class: "page theory" },
    h("div", { class: "topic-head" },
      h("div", { class: "crumbs" },
        h("a", { href: "#theory", onclick: e => { e.preventDefault(); showTheoryIndex(); } }, "Theory"), " › ",
        h("span", {}, t.group), " › ", t.sub ? [h("span", {}, t.sub), " › "] : null,
        h("span", { class: "here" }, t.title)),
      h("div", { class: "title-row" },
        h("h2", {}, t.title),
        h("span", { style: "flex:1" }),
        h("button", { class: "small", disabled: !prev, title: prev && "Previous: " + prev.title, onclick: () => showTopic(prev.id) }, "‹ Prev"),
        h("button", { class: "small", disabled: !next, title: next && "Next: " + next.title, onclick: () => showTopic(next.id) }, "Next ›")),
      h("div", { class: "row" },
        t.questions.length ? h("button", { class: "primary small", onclick: () => quizTopic(t) }, `Quiz · ${t.questions.length} questions`) : null,
        st.wrong ? h("button", { class: "small", onclick: () => startQuiz({ topics: [t.id], count: "all", filter: "wrong" }) }, `Redo ${st.wrong} wrong`) : null,
        h("span", { class: "muted" }, `${outline(t).length} section${outline(t).length === 1 ? "" : "s"} · ${st.done}/${st.total} questions done · `,
          h("a", { href: `vscode://file${ROOT}/${t.path}` }, "edit in VS Code ↗")))),
    h("div", { class: "card" }, body),
    h("div", { class: "row", style: "margin-top:16px" },
      h("button", { disabled: !prev, onclick: () => showTopic(prev.id) }, "← " + (prev?.title ?? "Previous topic")),
      h("button", { disabled: !next, onclick: () => showTopic(next.id) }, (next?.title ?? "Next topic") + " →"),
      t.questions.length ? h("button", { class: "primary", style: "margin-left:auto", onclick: () => quizTopic(t) }, "Quiz this topic") : null));
}
