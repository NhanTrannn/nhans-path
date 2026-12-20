"""Theory + quizzes: each data/source/theory/<group>/NN-<topic>.md file is one topic."""
import hashlib
import re

from config import OTHER_GROUP, ROOT, THEORY_DIR, THEORY_GROUPS
from labs import split_tags

GROUP_OF = dict(THEORY_GROUPS)
QID = re.compile(r"\s*\{#([\w-]+)\}\s*$")  # stable question id at the end of the heading: ### text {#c-001}


def parse_quiz(topic_id, text):
    """The "## Quiz" section: each "### " is a question, "- [ ]"/"- [x]" are options, "> " is the explanation.
    A question without a {#id} gets a hash id, which changes whenever its text is edited (tools/content.py ids adds ids)."""
    questions, cur, fence = [], None, False
    for line in text.split("\n"):
        if line.startswith("```"):
            fence = not fence
        if not fence and line.startswith("### "):
            m = QID.search(line)
            cur = {"text": QID.sub("", line[4:]).strip(), "qid": m and m.group(1), "body": [], "options": [], "why": []}
            questions.append(cur)
        elif cur is None:
            continue
        elif not fence and re.match(r"- \[[ xX]\] ", line):
            cur["options"].append({"text": line[6:].strip(), "ok": line[3] in "xX"})
        elif not fence and line.startswith(">"):
            cur["why"].append(line[1:].strip())
        elif not cur["options"]:
            cur["body"].append(line)
    out = []
    for q in questions:
        body = "\n".join(q["body"]).strip()
        n_ok = sum(o["ok"] for o in q["options"])
        if len(q["options"]) < 2 or n_ok == 0:
            continue
        qid = q["qid"] or f"{topic_id}:" + hashlib.sha1((q["text"] + body).encode()).hexdigest()[:10]
        out.append({"id": qid, "text": q["text"], "body": body, "options": q["options"],
                    "multi": n_ok > 1, "why": "\n".join(q["why"])})
    return out


def front_matter(text):
    """Optional block at the very top of a file:  ---\ntags: [fork, buffering]\n---  ->  ({"tags": "[fork, buffering]"}, rest)."""
    m = re.match(r"---\n(.*?)\n---\n+", text, re.S)
    if not m:
        return {}, text
    meta = dict(re.match(r"(\w[\w-]*):\s*(.*)", l).groups() for l in m.group(1).split("\n") if re.match(r"\w[\w-]*:", l))
    return meta, text[m.end():]


def outline_levels(text):
    """A topic can be written "# title, ## part, ### section" or, under a "## Theory" line, "### part, #### section".
    Returns the second form, the only one the rest of the code knows: every heading below the title goes one level
    down when there is a "## " heading other than "## Theory". Line numbers do not change."""
    lines, heads, fence = text.split("\n"), [], False
    for i, line in enumerate(lines):
        if line.startswith("```"):
            fence = not fence
        elif not fence and re.match(r"#{2,6} ", line) and not re.match(r"## Theory\s*$", line):
            heads.append(i)
    if any(lines[i].startswith("## ") for i in heads):
        for i in heads:
            if not lines[i].startswith("######"):
                lines[i] = "#" + lines[i]
    return "\n".join(lines)


def topic_files():
    """(group folder, path) in display order: groups as in THEORY_GROUPS, then files by name; private/ last.
    A group may have subfolders (mathematics/linear-algebra/…), shown as a level between the group and its topics."""
    order = [folder for folder, _ in THEORY_GROUPS]
    folders = sorted((p for p in THEORY_DIR.iterdir() if p.is_dir()),
                     key=lambda p: (p.name == "private", order.index(p.name) if p.name in order else len(order), p.name))
    return [(f.name, path) for f in folders for path in sorted(f.rglob("*.md"), key=lambda p: p.relative_to(f).parts)]


def topic_id_of(folder, path):
    """mathematics/linear-algebra/02-matrices.md -> "mathematics/matrices": the NN- prefix only sets the order, and the
    subfolder is left out so that moving a file inside its group keeps the progress saved in the browser."""
    return folder + "/" + re.sub(r"^\d+-", "", path.stem)


def sub_name(folder, path):
    """Name of the level between the group and the topic: mathematics/01-linear-algebra/x.md -> "Linear Algebra", "" for a
    file right in the group folder. A folder name with a capital letter or a space is shown as it is."""
    def name(d):
        d = re.sub(r"^\d+-", "", d)
        if re.search(r"[A-Z ]", d):
            return d
        small = {"a", "an", "and", "for", "in", "of", "on", "or", "the", "to", "with"}
        words = re.split(r"[-_]+", d)
        return " ".join(w if i and w in small else w.capitalize() for i, w in enumerate(words))
    return " › ".join(name(d) for d in path.relative_to(THEORY_DIR / folder).parts[:-1])


def parse_theory():
    topics, seen, owner = [], set(), {}  # owner: question id -> file that has it
    for folder, path in topic_files():
        text = path.read_text(encoding="utf-8")
        front, text = front_matter(text)
        m = re.search(r"^# (.+)$", text, re.M)
        parts = re.split(r"\n## Quiz[^\n]*", text, maxsplit=1)
        theory, quiz = outline_levels(parts[0]), parts[1] if len(parts) > 1 else ""
        theory = re.sub(r"^# .+\n+", "", theory, count=1)
        theory = re.sub(r"^## Theory\n+", "", theory.strip(), count=1)
        topic_id = topic_id_of(folder, path)
        if topic_id in seen:  # same file name in two subfolders: keep both readable, `make check` reports it
            topic_id = path.relative_to(THEORY_DIR).with_suffix("").as_posix()
        seen.add(topic_id)
        rel = path.relative_to(ROOT).as_posix()
        questions, twice = parse_quiz(topic_id, quiz), {}
        for q in questions:  # an id used twice (e.g. a copied file) must not stop the server: the later question gets another id
            if q["id"] in owner:
                twice.setdefault(owner[q["id"]], []).append(q["id"])
                while q["id"] in owner:
                    q["id"] += "~"
            owner[q["id"]] = rel
        for other, ids in twice.items():
            print(f"warning: {rel}: {len(ids)} question id(s) already used in {other} ({ids[0]}…); a copy of that file? Run: make check", flush=True)
        topics.append({"id": topic_id, "title": m.group(1).strip() if m else path.stem,
                       "group": GROUP_OF.get(folder, OTHER_GROUP), "sub": sub_name(folder, path), "path": rel,
                       "tags": split_tags(front.get("tags", "")),
                       "theory": theory, "questions": questions})
    return topics
