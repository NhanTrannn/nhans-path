#!/usr/bin/env python3
"""Content tools for data/source (run from anywhere).

    python3 tools/content.py check   report format problems; exit code 1 if there are errors   (make check)
    python3 tools/content.py ids     append a stable {#id} to every quiz question that has none  (make ids)

Uses the same parsers as the web backend, so "check passes" means the web UI reads the files the same way.
"""
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "web" / "backend"))
from config import ROOT  # noqa: E402
from labs import discover  # noqa: E402
from theory import QID, outline_levels, parse_quiz, topic_files, topic_id_of  # noqa: E402


def quiz_headings(path):
    """(line index, heading line) of every question in the "## Quiz" section, skipping code blocks."""
    out, in_quiz, fence = [], False, False
    for i, line in enumerate(path.read_text(encoding="utf-8").split("\n")):
        if line.startswith("```"):
            fence = not fence
        elif not fence and line.startswith("## "):
            in_quiz = line.startswith("## Quiz")
        elif in_quiz and not fence and line.startswith("### "):
            out.append((i, line))
    return out


MAX_POINTS = 9  # a part with more top-level points than this (and no sections) should be split


def outline_problems(text):
    """Theory outline rules (data/README.md): numbers are added by the web UI, headings are not empty,
    long parts are split into sections. Yields (line number, message, is_error)."""
    # Here "### " is a part and "#### " a section, whichever way the file is written (see outline_levels)
    lines, fence = outline_levels(re.split(r"\n## Quiz", text, maxsplit=1)[0]).split("\n"), False
    part, points, has_sections, titles = None, 0, False, 0

    def end_part():
        if part and points > MAX_POINTS and not has_sections:
            return [(part[0], f"part '{part[1][:40]}' has {points} points: split it into sections (headings one level deeper)", False)]
        return []

    for i, line in enumerate(lines, 1):
        if line.startswith("```"):
            fence = not fence
        if fence:
            continue
        if line.startswith("# "):
            titles += 1
            if titles > 1:
                yield i, f"second '# ' title ('{line[2:22]}'): use '## ' for the parts of the topic", False
        m = re.match(r"(#{3,6})\s*(.*)", line)
        if m and line.startswith("#"):
            title = m.group(2).strip()
            if not title:
                yield i, "empty heading", False
            elif re.match(r"([IVX]+|\d+|[a-z])[.)]\s", title):
                yield i, f"heading starts with a number ('{title[:20]}'): the web UI numbers headings by itself", False
            if len(m.group(1)) == 3:
                yield from end_part()
                part, points, has_sections = (i, title), 0, False
            elif len(m.group(1)) == 4:
                has_sections = True
                if not part:
                    yield i, f"section '{title[:40]}' comes before the first part: it is missing from the sidebar", False
        elif part and re.match(r"[-*] ", line):
            points += 1
    yield from end_part()


def check():
    errors, warnings = [], []
    err = lambda where, msg: errors.append(f"{where}: {msg}")
    warn = lambda where, msg: warnings.append(f"{where}: {msg}")
    seen, topics = {}, {}
    for folder, path in topic_files():
        rel = path.relative_to(ROOT)
        other = topics.setdefault(topic_id_of(folder, path), rel)
        if other != rel:
            err(rel, f"same file name as {other}: rename one, names must be unique inside a group")
        text = path.read_text(encoding="utf-8")
        if not re.search(r"^# .+", text, re.M):
            err(rel, "missing the '# Title' line")
        # ![alt](path): a relative path must point to a file next to the markdown file
        for m in re.finditer(r"!\[[^\]]*\]\(([^)\s]+)\)", text):
            src = m.group(1)
            if not re.match(r"[a-z]+:|/", src, re.I) and not (path.parent / unquote(src)).is_file():
                warn(f"{rel}:{text.count(chr(10), 0, m.start()) + 1}", f"image not found: {src}")
        old = re.search(r"^## Theory[ \t]*$", text, re.M)
        if old:
            warn(f"{rel}:{text.count(chr(10), 0, old.start()) + 1}", "old form: remove '## Theory' and use '## ' for parts, '### ' for sections")
        for line_no, msg, is_error in outline_problems(text):
            (err if is_error else warn)(f"{rel}:{line_no}", msg)
        if "\n## Quiz" not in text:
            continue
        heads = quiz_headings(path)
        for i, line in heads:
            m = QID.search(line)
            if not m:
                err(f"{rel}:{i + 1}", "question has no {#id} (run: make ids)")
            elif m.group(1) in seen:
                err(f"{rel}:{i + 1}", f"duplicate id {m.group(1)} (also in {seen[m.group(1)]})")
            else:
                seen[m.group(1)] = f"{rel}:{i + 1}"
        parsed = parse_quiz(folder, text.split("\n## Quiz", 1)[1])
        if len(parsed) < len(heads):
            err(rel, f"{len(heads) - len(parsed)} question(s) ignored: they need at least 2 options and one '- [x]'")
        for q in parsed:
            if not q["why"]:
                warn(rel, f"no '> explanation' for: {q['text'][:60]}")
    for lab in discover():
        where = lab["files"][0]
        if lab["kind"] == "program" and not lab["answer"]:
            warn(where, "no entry in ANSWERS.md")
        elif lab["kind"] == "program" and not lab["expected"]:
            warn(where, "ANSWERS.md entry has no **Expected output:** block")
    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("error:", e)
    print(f"{len(seen)} questions, {len(errors)} error(s), {len(warnings)} warning(s)")
    return 1 if errors else 0


def assign_ids():
    files = topic_files()
    used = Counter()
    for _, path in files:
        for _, line in quiz_headings(path):
            m = QID.search(line)
            if m:
                prefix, _, num = m.group(1).rpartition("-")
                used[prefix] = max(used[prefix], int(num) if num.isdigit() else 0)
    added = 0
    for folder, path in files:
        heads = quiz_headings(path)
        missing = [i for i, line in heads if not QID.search(line)]
        if not missing:
            continue
        # Reuse the prefix most ids in this file have, else build one from the path: cpp/02-functions.md -> cpp-functions
        prefixes = Counter(QID.search(l).group(1).rpartition("-")[0] for _, l in heads if QID.search(l))
        prefix = prefixes.most_common(1)[0][0] if prefixes else folder + "-" + re.sub(r"^\d+-", "", path.stem)
        lines = path.read_text(encoding="utf-8").split("\n")
        for i in missing:
            used[prefix] += 1
            lines[i] = f"{lines[i].rstrip()} {{#{prefix}-{used[prefix]:03d}}}"
            added += 1
        with open(path, "w", encoding="utf-8", newline="\n") as f:  # keep LF on Windows too
            f.write("\n".join(lines))
        print(f"{path.relative_to(ROOT)}: {len(missing)} id(s) added")
    print(f"{added} id(s) added")
    return 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "check":
        sys.exit(check())
    if cmd == "ids":
        sys.exit(assign_ids())
    sys.exit(__doc__)
