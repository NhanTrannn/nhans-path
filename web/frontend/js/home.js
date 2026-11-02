// Overview page: where to continue, topics that need review, progress by group, exam date.
import { $, h, LABS, saveStore, set, setHash, store, TOPICS } from "./core.js";
import { counts, renderNav, theoryBanner, topicGroups } from "./nav.js";
import { go } from "./lab.js";
import { labGroups, labStats, showLabIndex } from "./labindex.js";
import { isRead, outline, qStats, roman, showTheoryIndex, showTopic } from "./theory.js";
import { startQuiz } from "./quiz.js";

// ---------- overview
// Exam date picked on this page (store.__exam = "YYYY-MM-DD"): days left, or null when none is set
export function daysLeft() {
  if (!store.__exam) return null;
  const [y, m, d] = store.__exam.split("-").map(Number), today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - today) / 864e5);
}

const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "—";
// "II. Pointers › Basics" for the section key "1" or "1-0" of a topic
function sectionName(t, key) {
  if (key == null) return "";
  const [i, j] = key.split("-").map(Number), s = outline(t)[i];
  return s ? `${roman(i + 1)}. ${s.title}` + (s.parts[j] ? ` › ${s.parts[j]}` : "") : "";
}
// head: [[label, class]…] or null; rows: <tr> elements
const table = (head, rows) => h("div", { class: "tbl-wrap" }, h("table", { class: "data" },
  head ? h("thead", {}, h("tr", {}, head.map(([label, cls]) => h("th", { class: cls }, label)))) : null,
  h("tbody", {}, rows)));
const what = (title, sub) => h("td", {}, title, sub ? h("span", { class: "sub" }, sub) : null);
const act = (label, fn, primary) => h("td", { class: "acts" }, fn ? h("button", { class: "small" + (primary ? " primary" : ""), onclick: fn }, label) : null);
const groupHead = (title, note, button) => h("div", { class: "group-head" }, h("h3", {}, title),
  note ? h("span", { class: "muted" }, note) : null, h("span", { style: "flex:1" }), button);

export function showHome() {
  set({ mode: "home" });
  setHash("home");
  renderNav();
  const allQ = TOPICS.flatMap(t => t.questions), qs = qStats(allQ), c = counts();
  const allIds = TOPICS.map(t => t.id), nRead = TOPICS.filter(isRead).length, d = daysLeft();

  // Continue: the last topic/section read and lab opened (or the first ones not done yet), the quiz questions now wrong
  const last = store.__last || {};
  const lt = TOPICS.find(t => t.id === last.theory?.id), ll = LABS.find(l => l.id === last.lab);
  const nextTopic = TOPICS.find(t => !isRead(t));
  const nextLab = LABS.find(l => l.kind === "program" && !(store[l.id] || {}).mark);
  const lbl = s => h("td", { class: "lbl" }, s);
  const cont = table(null, [
    h("tr", {}, lbl("Theory"),
      lt ? what(lt.title, sectionName(lt, last.theory.sec) || lt.group) : nextTopic ? what(nextTopic.title, "not read yet") : what("Every topic has been read"),
      lt ? act("Resume", () => showTopic(lt.id, last.theory.sec), true) : nextTopic ? act("Start", () => showTopic(nextTopic.id), true) : act()),
    h("tr", {}, lbl("Lab"),
      ll ? what(ll.title, ll.id) : nextLab ? what(nextLab.title, `${nextLab.id} · not graded yet`) : what("Every lab is graded"),
      ll ? act("Resume", () => go(ll.id)) : nextLab ? act("Start", () => go(nextLab.id)) : act()),
    h("tr", {}, lbl("Quiz"),
      what(qs.wrong ? `${qs.wrong} question${qs.wrong > 1 ? "s" : ""} currently wrong` : "No wrong answers to review", `${qs.done}/${allQ.length} answered`),
      h("td", { class: "acts" },
        qs.wrong ? h("button", { class: "small", onclick: () => startQuiz({ topics: allIds, count: "all", filter: "wrong", exam: false }) }, "Review wrong") : null,
        h("button", { class: "small", disabled: !TOPICS.length, onclick: () => startQuiz({ topics: allIds, count: "20", filter: "all", exam: true }) }, "20-question mock exam"))),
  ]);

  // Needs review: topics with questions currently wrong, the highest share of wrong answers first
  const weak = TOPICS.map(t => ({ t, st: qStats(t.questions) })).filter(x => x.st.wrong)
    .sort((a, b) => b.st.wrong / b.st.done - a.st.wrong / a.st.done || b.st.wrong - a.st.wrong).slice(0, 6);
  const review = weak.length
    ? table([["Topic"], ["Wrong", "num"], ["Correct", "num"], [""]], weak.map(({ t, st }) => h("tr", {},
        what(h("a", { href: "#theory/" + t.id, onclick: e => { e.preventDefault(); showTopic(t.id); } }, t.title), t.group),
        h("td", { class: "num bad" }, String(st.wrong)),
        h("td", { class: "num" }, pct(st.done - st.wrong, st.done)),
        act("Redo wrong", () => startQuiz({ topics: [t.id], count: "all", filter: "wrong", exam: false })))))
    : h("p", { class: "muted" }, "Nothing to review yet. Topics with questions you got wrong show up here, worst first.");

  const theoryRows = topicGroups().map(g => {
    const st = qStats(g.topics.flatMap(t => t.questions));
    return h("tr", {}, h("td", {}, g.name),
      h("td", { class: "num" }, `${g.topics.filter(isRead).length}/${g.topics.length}`),
      h("td", { class: "num" }, `${st.done}/${st.total}`),
      h("td", { class: "num" }, pct(st.done - st.wrong, st.done)));
  });
  const labRows = labGroups().map(g => {
    const st = labStats(g.topics.flatMap(t => t.labs));
    return h("tr", {}, h("td", {}, g.name),
      h("td", { class: "num" }, String(st.total)),
      h("td", { class: "num" }, st.prog ? `${st.done}/${st.prog}` : "—"),
      h("td", { class: "num" }, pct(st.right, st.done)));
  });

  const stat = (value, label) => h("div", {}, h("b", {}, value), h("span", {}, label));
  const exam = h("label", { class: "exam" }, "Exam date",
    h("input", { type: "date", value: store.__exam || "", onchange: e => {
      if (e.target.value) store.__exam = e.target.value; else delete store.__exam;
      saveStore(); showHome();
    } }),
    d == null ? null : h("span", {}, d > 0 ? `${d} day${d > 1 ? "s" : ""} left` : d === 0 ? "today" : "passed"));

  $("#main").replaceChildren(h("div", { class: "page" },
    theoryBanner(),
    h("div", { class: "eyebrow" }, "Overview"),
    h("div", { class: "title-row" }, h("h2", {}, "Study overview"), h("span", { style: "flex:1" }), exam),
    h("p", { class: "lead" }, `${LABS.length} labs · ${allQ.length} quiz questions · ${TOPICS.length} theory topics. Predict first, run second, understand why.`),
    h("div", { class: "stat-strip" },
      stat(`${nRead}/${TOPICS.length}`, "theory topics read"),
      stat(`${qs.done}/${allQ.length}`, "quiz questions answered"),
      stat(pct(qs.done - qs.wrong, qs.done), "correct on the latest attempt"),
      stat(`${c.done}/${c.total}`, "labs self-graded")),
    h("div", { class: "cols" },
      h("section", {}, groupHead("Continue"), cont),
      h("section", {}, groupHead("Needs review", "topics with wrong answers"), review)),
    h("div", { class: "cols" },
      h("section", {}, groupHead("Theory & quiz by group", null, h("button", { class: "small", onclick: showTheoryIndex }, "All topics →")),
        table([["Group"], ["Read", "num"], ["Answered", "num"], ["Correct", "num"]], theoryRows)),
      h("section", {}, groupHead("Labs by group", null, h("button", { class: "small", onclick: showLabIndex }, "All labs →")),
        table([["Group"], ["Labs", "num"], ["Graded", "num"], ["Right", "num"]], labRows)))));
  $("#main").scrollTop = 0;
}
