// Top bar (mode tabs, resume, exam chip) and the sidebar: lab / theory / quiz topic lists, hide / resize; group swatches, icons.
import { $, current, currentTopic, filter, h, LABS, labTopic, mode, set, store, TOPICS } from "./core.js";
import { RUNS } from "./terminal.js";
import { daysLeft, showHome } from "./home.js";
import { go } from "./lab.js";
import { labGroups, labStats, labTopicById, showLabIndex, showLabTopic } from "./labindex.js";
import { isRead, outline, qStats, roman, scrollToSection, showTheoryIndex, showTopic } from "./theory.js";
import { showQuiz, startQuiz } from "./quiz.js";

// ---------- sidebar
export function counts() {
  const ids = LABS.filter(l => l.kind === "program").map(l => l.id);
  const st = id => store[id] || {};
  return { total: ids.length, done: ids.filter(id => st(id).mark).length, right: ids.filter(id => st(id).mark === "right").length, wrong: ids.filter(id => st(id).mark === "wrong").length };
}
// Hue of the small swatch next to a group name (desaturated in style.css: .sw)
export const HUE = { "c": 215, "cpp": 265, "linux-process": 170, "linux-signal": 35, "linux-thread": 345, "linux-ipc": 195, "kernel-module": 20, "shell": 140, "alp": 95, "design-patterns": 300 };
// Topics come from the server already sorted by group (see THEORY_GROUPS in web/backend/config.py)
const GROUP_HUES = { "C": 215, "C++": 265, "Linux": 170, "Advanced Linux (ALP)": 95, "Build, debug & kernel": 20 };
export const topicHue = t => GROUP_HUES[t.group] ?? 300;
export function topicGroups() {
  const groups = new Map();
  for (const t of TOPICS) { const g = t.group || "Other"; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(t); }
  return [...groups].map(([name, topics]) => ({ name, topics }));
}
export const hueStyle = hue => `--h:${hue}`;
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  lab: '<path d="M9 3h6M10 3v6l-5.6 9.6A1.6 1.6 0 0 0 5.8 21h12.4a1.6 1.6 0 0 0 1.4-2.4L14 9V3"/><path d="M7.5 15h9"/>',
  theory: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h8M8 11h6"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.6c-.6.3-1 .8-1 1.6M12 17h.01"/>',
};
function svgIcon(k) {
  const t = document.createElement("template");
  t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
  return t.content.firstChild;
}
export function theoryBanner() {
  return TOPICS.length ? null : h("div", { class: "banner", html:
    "<b>Could not load theory/quizzes from the server.</b><br>The running server is an old version: stop it (Ctrl+C in the terminal running <code>make web</code>), run <code>make web</code> again and reload the page." });
}

export function renderNav() {
  $("#app").dataset.mode = mode;   // the Overview page has no sidebar (.app[data-mode="home"] in style.css)
  $("#sideToggle").disabled = mode === "home";
  const wrong = qStats(TOPICS.flatMap(t => t.questions)).wrong;
  const M = [["home", "Overview"], ["lab", "Labs"], ["theory", "Theory"], ["quiz", "Quiz"]];
  $("#modes").replaceChildren(...M.map(([k, v]) =>
    h("button", { class: mode === k ? "on" : "", onclick: () => switchMode(k) }, svgIcon(k), v,
      k === "quiz" && wrong ? h("span", { class: "badge", title: "questions currently wrong" }, String(wrong)) : null)));
  renderTopBar();
  if (mode === "lab") renderLabNav(); else renderTopicNav();
}
function switchMode(k) {
  if (k === "home") showHome();
  else if (k === "lab") showLabIndex();
  else if (k === "theory") showTheoryIndex();
  else showQuiz();
}

// ---------- top bar
// The exam chip counts the days to the date set on the Overview page. Resume goes back to the last topic section or
// lab opened (store.__last, written by theory.js / lab.js); it is hidden while that page is on screen.
function renderTopBar() {
  const d = daysLeft(), chip = $("#examChip");
  chip.hidden = d == null || d < 0;
  chip.textContent = d > 1 ? `Exam in ${d} days` : d === 1 ? "Exam tomorrow" : "Exam today";
  chip.onclick = showHome;
  const last = store.__last || {}, btn = $("#resume");
  let label = "", title = "", open = null;
  if (last.kind === "lab") {
    const lab = LABS.find(l => l.id === last.lab);
    if (lab && !(mode === "lab" && current?.id === lab.id && location.hash.startsWith("#lab/")))
      [label, title, open] = [lab.name, `${lab.id}: ${lab.title}`, () => go(lab.id)];
  } else if (last.theory) {
    const t = TOPICS.find(x => x.id === last.theory.id), key = last.theory.sec;
    const i = key == null ? -1 : +key.split("-")[0], s = t && outline(t)[i];
    if (t && !(mode === "theory" && currentTopic?.id === t.id))
      [label, title, open] = [t.title + (s ? ` › ${roman(i + 1)}` : ""), t.title + (s ? ` › ${roman(i + 1)}. ${s.title}` : ""), () => showTopic(t.id, key)];
  }
  btn.hidden = !open;
  btn.replaceChildren(h("span", { class: "k" }, "Resume"), h("span", { class: "v" }, label));
  btn.title = open ? "Back to " + title : "";
  btn.onclick = open;
}

// The top-bar button hides / shows the sidebar (html[data-side="off"]); dragging its right edge resizes it.
// Both are kept in localStorage and applied before the first paint by index.html; the width is in rem so it follows the text size.
export function initSidebar() {
  const root = document.documentElement, grip = $("#sideGrip");
  const save = (k, v) => { try { v ? localStorage.setItem("nhans-path:" + k, v) : localStorage.removeItem("nhans-path:" + k); } catch {} };
  $("#sideToggle").onclick = () => {
    if (root.dataset.side === "off") delete root.dataset.side; else root.dataset.side = "off";
    save("side", root.dataset.side);
  };
  grip.addEventListener("pointerdown", e => {
    e.preventDefault();
    const rem = parseFloat(getComputedStyle(root).fontSize), left = $("#app").getBoundingClientRect().left;
    const move = ev => root.style.setProperty("--side-w", Math.min(48, Math.max(22, (ev.clientX - left) / rem)).toFixed(1) + "rem");
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      delete root.dataset.drag;
      save("side-w", root.style.getPropertyValue("--side-w"));
    };
    root.dataset.drag = "1";
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  });
  grip.addEventListener("dblclick", () => { root.style.removeProperty("--side-w"); save("side-w", null); });
}

// Theory sidebar, like a tutorial site: group → topic (▾ opens its "### " sections) → "#### " parts of the section being read
export const openTopics = new Set();
function renderTheoryNav() {
  const nRead = TOPICS.filter(isRead).length;
  $("#bar").style.width = (TOPICS.length ? 100 * nRead / TOPICS.length : 0) + "%";
  $("#stats").textContent = TOPICS.length ? `${nRead}/${TOPICS.length} topics read` : "Theory not loaded";
  const all = (open) => { for (const t of TOPICS) open ? openTopics.add(t.id) : openTopics.delete(t.id); renderNav(); };
  $("#filters").replaceChildren(
    h("button", { class: "small", onclick: () => all(true) }, "Expand all"),
    h("button", { class: "small", onclick: () => all(false) }, "Collapse all"));
  const nav = $("#nav");
  nav.replaceChildren(...topicGroups().map(g => h("div", { class: "group tree", style: hueStyle(topicHue(g.topics[0])) },
    h("h2", {}, h("span", { class: "sw" }), g.name),
    g.topics.map(t => {
      const secs = outline(t), here = mode === "theory" && currentTopic?.id === t.id;
      // Sections of another topic open it first; on the topic on screen they only scroll
      const goTo = key => here ? scrollToSection(key) : showTopic(t.id, key);
      const node = h("div", { class: "tnode" + (openTopics.has(t.id) ? " open" : "") + (here ? " here" : "") });
      const toggle = e => { e.stopPropagation(); node.classList.toggle("open") ? openTopics.add(t.id) : openTopics.delete(t.id); };
      node.append(
        h("div", { class: "item" + (here ? " active" : ""), title: t.title, onclick: () => here ? scrollToSection("0") : showTopic(t.id) },
          h("span", { class: "nm" }, t.title),
          isRead(t) ? h("span", { class: "read", title: "read" }, "✓") : null,
          secs.length ? h("button", { class: "caret", title: `${secs.length} sections`, "aria-label": "Show sections", onclick: toggle }, "▾") : null),
        secs.length ? h("div", { class: "secs" }, secs.map((s, i) => h("div", { class: "sec", "data-k": String(i) },
          h("a", { class: "srow", href: "#", onclick: e => { e.preventDefault(); goTo(String(i)); } }, h("span", { class: "n" }, roman(i + 1)), s.title),
          s.parts.length ? h("div", { class: "parts" }, s.parts.map((p, j) =>
            h("a", { class: "prow", href: "#", "data-k": `${i}-${j}`, onclick: e => { e.preventDefault(); goTo(`${i}-${j}`); } }, p))) : null))) : null);
      return node;
    }))));
  nav.querySelector(".tnode.here")?.scrollIntoView({ block: "nearest" });
}

// Quiz (and search) sidebar: topics with their progress; the filter keeps topics with unanswered or wrong questions
let quizFilter = "all";
function renderTopicNav() {
  if (mode === "theory") return renderTheoryNav();
  const all = TOPICS.flatMap(t => t.questions), stats = qStats(all);
  $("#bar").style.width = (all.length ? 100 * stats.done / all.length : 0) + "%";
  $("#stats").textContent = TOPICS.length ? `${stats.done}/${all.length} questions done · ${stats.wrong} wrong` : "Quizzes not loaded";
  const F = { all: "All", todo: "Unfinished", wrong: "Has wrong" };
  $("#filters").replaceChildren(...Object.entries(F).map(([k, v]) =>
    h("button", { class: "small" + (quizFilter === k ? " on" : ""), onclick: () => { quizFilter = k; renderNav(); } }, v)));
  const keep = t => { const st = qStats(t.questions); return quizFilter === "all" || (quizFilter === "todo" ? st.done < st.total : st.wrong > 0); };
  const groups = topicGroups().map(g => ({ ...g, shown: g.topics.filter(keep) })).filter(g => g.shown.length);
  $("#nav").replaceChildren(...groups.map(g => h("div", { class: "group", style: hueStyle(topicHue(g.topics[0])) },
    h("h2", {}, h("span", { class: "sw" }), `${g.name} · ${g.topics.reduce((n, t) => n + t.questions.length, 0)} questions`),
    g.shown.map(t => {
      const st = qStats(t.questions);
      const dot = !st.done ? "" : st.wrong ? "wrong" : st.done === st.total ? "right" : "pred";
      return h("div", { class: "item", onclick: () => mode === "quiz" ? startQuiz({ topics: [t.id], count: "all", filter: "all" }) : showTopic(t.id) },
        h("span", { class: "dot " + dot }),
        h("span", { class: "nm" }, t.title, h("small", {}, `${st.done}/${st.total} questions` + (st.wrong ? ` · ${st.wrong} wrong` : "")),
          h("div", { class: "minibar" }, h("div", { style: `width:${st.total ? 100 * st.done / st.total : 0}%` }))));
    }))));
  if (!groups.length) $("#nav").append(h("div", { class: "empty" }, quizFilter === "wrong" ? "No wrong answers." : "Every topic is finished."));
}
function renderLabNav() {
  const c = counts();
  $("#bar").style.width = (c.total ? 100 * c.done / c.total : 0) + "%";
  $("#stats").textContent = `${c.done}/${c.total} labs graded · ${c.right} right · ${c.wrong} wrong`;
  const F = { all: "All", todo: "To do", wrong: "Guessed wrong" };
  $("#filters").replaceChildren(...Object.entries(F).map(([k, v]) =>
    h("button", { class: "small" + (filter === k ? " on" : ""), onclick: () => { set({ filter: k }); renderNav(); } }, v)));
  const nav = $("#nav");
  nav.replaceChildren();
  // On the index page: one row per topic. Inside a topic or a lab: that topic's labs only.
  const keep = l => {
    const s = store[l.id] || {};
    return filter === "all" || (filter === "todo" ? !s.mark && l.kind === "program" : s.mark === "wrong");
  };
  const topic = labTopic && labTopicById(labTopic);
  if (!topic) {
    for (const g of labGroups())
      nav.append(h("div", { class: "group", style: hueStyle(HUE[g.topics[0].dir] ?? 245) }, h("h2", {}, h("span", { class: "sw" }), g.name),
        g.topics.map(t => {
          const st = labStats(t.labs), shown = t.labs.filter(keep);
          if (!shown.length) return null;
          return h("div", { class: "item", onclick: () => showLabTopic(t.id) },
            h("span", { class: "dot " + (st.wrong ? "wrong" : st.prog && st.done === st.prog ? "right" : st.done ? "pred" : "") }),
            h("span", { class: "nm" }, t.title, h("small", {}, filter === "all" ? `${t.labs.length} labs · ${st.done}/${st.prog} graded` : `${shown.length} ${filter === "todo" ? "to do" : "wrong"}`),
              h("div", { class: "minibar" }, h("div", { style: `width:${st.prog ? 100 * st.done / st.prog : 0}%` }))));
        })));
  } else {
    nav.append(h("div", { class: "item", onclick: showLabIndex }, h("span", { class: "nm" }, "← All lab topics")));
    nav.append(h("div", { class: "group", style: hueStyle(HUE[topic.dir] ?? 245) },
      h("h2", { style: "cursor:pointer", onclick: () => showLabTopic(topic.id) }, h("span", { class: "sw" }), topic.title),
      topic.labs.filter(keep).map(lab => {
        const s = store[lab.id] || {};
        const dot = s.mark || (s.pred?.trim() ? "pred" : "");
        const running = RUNS[lab.id] && !RUNS[lab.id].done;
        return h("div", { class: "item" + (current?.id === lab.id && location.hash.startsWith("#lab/") ? " active" : ""), onclick: () => go(lab.id) },
          h("span", { class: "dot " + dot }),
          h("span", { class: "nm" }, lab.name, h("small", {}, lab.title)),
          running ? h("span", { class: "run-badge", title: "running" }, "●") : null);
      })));
  }
  if (!nav.children.length) nav.append(h("div", { class: "empty" }, "No labs."));
}
