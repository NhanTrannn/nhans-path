#!/usr/bin/env python3
"""Backend for the Nhan's Path web UI. Python 3 standard library only.

    python3 web/backend/server.py [--port 8000]     (or: make web / npm start)

Serves the frontend (web/frontend) and a JSON API:
  GET  /api/labs                 labs + source code + answers (+ can_run: false on Windows, where labs cannot run)
  GET  /api/theory               theory + quiz questions
  GET  /api/search?q=…           full-text search (&kind=lab|theory|quiz, &tag=…)
  GET  /api/tags                 tags with their counts
  GET  /api/version              changes when a file changes: the page polls it to update itself (live.js)
  GET  /api/migrations           old id -> new id maps, applied once to the progress saved in the browser
  POST /api/runs                 build & run a lab ({id}; the shell lab opens bash)
  GET  /api/runs/<id>?from=N     output starting at chunk N
  POST /api/runs/<id>/<action>   input | key | job | signal | ps | stop
Listens on 127.0.0.1 only and checks Host/Origin, because running the shell lab opens bash.
"""
import argparse
import hashlib
import json
import os
import re
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

from config import BACKEND, FRONTEND, MIGRATIONS_DIR, ROOT, SOURCE
import db
from labs import find_lab
from runner import CAN_RUN, KEYS, RUNS, RUNS_LOCK, SIGNALS, gc_runs, kill_all_runs, start_run

STATIC_TYPES = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
                ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
                ".woff2": "font/woff2"}
# Images that theory/quiz markdown links to, served from data/source under /media/
MEDIA_TYPES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
               ".webp": "image/webp", ".svg": "image/svg+xml"}


def version():
    """What the page needs to notice an edit: one short hash per kind of file (content includes the images)."""
    def stamp(folder, *suffixes):
        files = sorted(f for f in folder.rglob("*") if f.suffix.lower() in suffixes)
        return hashlib.sha1(repr([(str(f), f.stat().st_size, f.stat().st_mtime_ns) for f in files]).encode()).hexdigest()[:12]
    return {"content": db.signature()[:12], "media": stamp(SOURCE, *MEDIA_TYPES),
            "css": stamp(FRONTEND / "css", ".css"), "code": stamp(FRONTEND, ".js", ".html")}


class Handler(BaseHTTPRequestHandler):
    server_version = "nhans-path"

    def log_message(self, fmt, *args):
        pass

    def allowed(self):
        port = self.server.server_address[1]
        ok_hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        origin = self.headers.get("Origin")
        return self.headers.get("Host") in ok_hosts and (
            origin is None or origin.split("//", 1)[-1] in ok_hosts)

    def reply(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.allowed():
            return self.reply({"error": "forbidden"}, 403)
        url = urlparse(self.path)
        q = parse_qs(url.query)
        if url.path == "/" or url.path.startswith(("/css/", "/js/", "/vendor/")):
            return self.static(url.path)
        if url.path.startswith("/media/"):
            return self.media(unquote(url.path[len("/media/"):]))
        # Content comes from data/nhans-path.db, which db.py rebuilds whenever a file in data/source changes
        if url.path == "/api/labs":
            # root for vscode://file<root>/<file>: "/home/u/nhans-path", or "/C:/Users/u/nhans-path" on Windows
            root = ROOT.as_posix()
            return self.reply({"root": root if root.startswith("/") else "/" + root, "can_run": CAN_RUN, "labs": db.labs()})
        if url.path == "/api/theory":
            return self.reply({"topics": db.topics()})
        if url.path == "/api/search":
            arg = lambda k: q.get(k, [None])[0]
            return self.reply({"results": db.search(arg("q"), kind=arg("kind"), tag=arg("tag"))})
        if url.path == "/api/tags":
            return self.reply({"tags": db.all_tags()})
        if url.path == "/api/version":
            try:
                return self.reply(version())
            except OSError:  # a file disappeared while being listed (git checkout, rename): the page asks again
                return self.reply({"error": "files are changing"}, 503)
        if url.path == "/api/migrations":
            return self.reply({p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(MIGRATIONS_DIR.glob("*.json"))})
        m = re.fullmatch(r"/api/runs/(\w+)", url.path)
        if m and m.group(1) in RUNS:
            return self.reply(RUNS[m.group(1)].snapshot(int(q.get("from", ["0"])[0])))
        self.reply({"error": "not found"}, 404)

    def media(self, rel):
        f = (SOURCE / rel).resolve()
        if SOURCE.resolve() not in f.parents or not f.is_file() or f.suffix.lower() not in MEDIA_TYPES:
            return self.reply({"error": "not found"}, 404)
        body = f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", MEDIA_TYPES[f.suffix.lower()])
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def static(self, path):
        f = (FRONTEND / (path.lstrip("/") or "index.html")).resolve()
        if FRONTEND not in f.parents or not f.is_file() or f.suffix not in STATIC_TYPES:
            return self.reply({"error": "not found"}, 404)
        body = f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", STATIC_TYPES[f.suffix])
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if not self.allowed() or not self.headers.get("Content-Type", "").startswith("application/json"):
            return self.reply({"error": "forbidden"}, 403)
        try:
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        except ValueError:
            return self.reply({"error": "bad json"}, 400)
        path = urlparse(self.path).path

        if path == "/api/runs":
            gc_runs()
            lab = find_lab(body.get("id", ""))
            if not lab or lab["kind"] == "readonly":
                return self.reply({"error": "this lab cannot be run"}, 400)
            run, log = start_run(lab)
            if not run:
                return self.reply({"ok": False, "build_log": log})
            with RUNS_LOCK:
                RUNS[run.id] = run
            return self.reply({"ok": True, "run": run.id, "build_log": log})

        m = re.fullmatch(r"/api/runs/(\w+)/(\w+)", path)
        run = RUNS.get(m.group(1)) if m else None
        if not run:
            return self.reply({"error": "not found"}, 404)
        action = m.group(2)
        if action == "input":
            run.write(body.get("text", "").encode())
        elif action == "key" and body.get("key") in KEYS:
            run.write(KEYS[body["key"]])
        elif action == "job" and body.get("cmd") in ("fg", "bg"):
            run.job(body["cmd"])
        elif action == "signal" and body.get("sig") in SIGNALS:
            err = run.send_signal(body["sig"], bool(body.get("group")))
            if err:
                return self.reply({"error": err}, 409)
        elif action == "ps":
            run.ps()
        elif action == "stop":
            run.kill_all()
        else:
            return self.reply({"error": "bad action"}, 400)
        self.reply({"ok": True})


def reload_on_change():
    """Backend code changed: re-exec ourselves (the frontend is re-read on every request, so it needs nothing)."""
    files = sorted(BACKEND.glob("*.py"))
    stamp = lambda: [f.stat().st_mtime for f in files]
    first = stamp()
    while True:
        time.sleep(1)
        try:
            if stamp() == first:
                continue
        except OSError:
            continue
        print("backend changed, restarting", flush=True)
        kill_all_runs()
        os.execv(sys.executable, [sys.executable] + sys.argv)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--port", type=int, default=8000)
    args = ap.parse_args()
    srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    srv.daemon_threads = True
    print(f"Nhan's Path web: http://localhost:{args.port}  (Ctrl+C to stop)", flush=True)
    if os.name == "posix":  # os.execv on Windows starts a detached copy instead: restart by hand there
        threading.Thread(target=reload_on_change, daemon=True).start()
    if not CAN_RUN:
        print("Labs cannot run on this OS (they need Linux or WSL2): theory, quizzes and answers still work.", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        kill_all_runs()


if __name__ == "__main__":
    main()
