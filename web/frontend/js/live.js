// Live update: the page follows the files, no reload by hand. Once a second (only while the tab is visible) it asks
// /api/version what changed: content → load it again and redraw the page on screen in place; style.css → swap the
// stylesheet; .js / index.html → reload the page. A quiz or a running lab is never interrupted.
import { $, api, currentTopic, LABS, mode, quiz, set } from "./core.js";
import { refreshLab } from "./lab.js";
import { renderNav } from "./nav.js";
import { setMediaVersion } from "./render.js";
import { RUNS } from "./terminal.js";
import { refreshTopic } from "./theory.js";

let seen = null, busy = false;

// first: the version read before the data was loaded; route: draws the page of the current #hash (main.js)
export function initLive(first, route) {
  if (!first?.content) return;   // an older server without /api/version
  seen = first;
  const tick = async () => {
    if (busy || document.hidden) return;
    busy = true;
    // Usually the server is stopped or restarting, or a file is half saved: the next tick tries again
    try { await check(route); } catch (e) { console.warn("live update:", e); }
    busy = false;
  };
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
}

async function check(route) {
  const now = await api("/api/version");
  if (!now.content) return;
  if (now.css !== seen.css) { swapCss(now.css); seen.css = now.css; }
  if (now.content !== seen.content) {
    const [d, th] = await Promise.all([api("/api/labs"), api("/api/theory")]);
    if (!d.labs || !th.topics) return;
    if (now.media !== seen.media) setMediaVersion(now.media);
    set({ LABS: d.labs, TOPICS: th.topics });
    Object.assign(seen, { content: now.content, media: now.media });
    await redraw(route);
  }
  const running = Object.values(RUNS).some(r => !r.done);
  if (now.code !== seen.code && !running && !(quiz && !quiz.finished)) location.reload();
}

async function redraw(route) {
  if (mode === "theory" && currentTopic) return refreshTopic();
  if (mode === "lab" && location.hash.startsWith("#lab/") && LABS.length) return refreshLab();
  if (mode === "quiz" && quiz) return renderNav();   // questions on screen stay as they are until the next quiz
  const main = $("#main"), top = main.scrollTop;
  await route();
  main.scrollTop = top;
}

function swapCss(v) {
  const old = document.querySelector('link[href^="/css/style.css"]');
  if (!old) return;
  const link = old.cloneNode();
  link.href = "/css/style.css?v=" + v;
  link.onload = () => old.remove();   // the old one stays until then, so the page never shows without styles
  old.after(link);
}
