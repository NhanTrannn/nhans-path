# data — content of Nhan's Path

```
data/
├── source/                       written by hand, the only place to edit content
│   ├── labs/<dir>/               NN_name.c | NN_name.cpp + ANSWERS.md (+ README.md / extra files)
│   └── theory/<group>/           NN-topic.md (theory + quiz); private/ is not committed
├── migrations/YYYY-MM-DD-*.json  old id -> new id, applied once to the progress saved in the browser
├── schema.sql                    tables of the database
└── nhans-path.db                 generated: cache + search index (not committed)
```

Markdown and C/C++ files are the source of truth: easy to edit in VS Code, reviewable with `git diff`.
Anything generated from them (binaries in `build/`, the database `nhans-path.db`) can be deleted and rebuilt.
The web server rebuilds the database by itself whenever a source file changes; `make db` does it by hand.

After editing, run `make check`. An open web UI shows the edit by itself about a second after you save.

## Labs: `source/labs/<dir>/`

| Dir | Group in the UI | Built by `make` |
| --- | --- | --- |
| `c`, `cpp` | C, C++ | yes |
| `linux-process`, `linux-signal`, `linux-thread`, `linux-ipc` | Linux system programming | yes (`linux-thread` adds `-pthread`, `linux-ipc` `-lrt`) |
| `alp` | Advanced Linux (ALP) | yes (`-pthread -ldl -lrt`) |
| `design-patterns` | Design patterns | yes (`-pthread`) |
| `kernel-module` | Kernel & shell | no — build it in its own directory |
| `shell` | Kernel & shell | no — `drills.md` only |

A lab's id is `<dir>/<file name without extension>`, e.g. `linux-ipc/01_pipe`. Keep the `NN_` prefix: it sets the order.

### A new lab
1. Create `source/labs/<dir>/NN_name.c` starting with the header comment the web UI reads:
   ```c
   /*
    * Lab: one-line title
    * Topic: what it is about
    * Predict before running: the question to answer before running it
    * Key idea: the explanation in one or two sentences
    * Try next: an experiment to try afterwards
    * Intentional compiler warning: (only if there is one) which warning and why
    * Tags: (optional) fork, buffering
    * !!! (optional) a warning shown in red, e.g. "Needs 2 terminals"
    */
   ```
2. Add its entry to `source/labs/<dir>/ANSWERS.md`:
   ````markdown
   ### NN_name — title

   **Question:** …

   **Expected output:**

   ```text
   exact output of the program
   ```

   **Explanation:** …
   ````
   Put `⚠️ nondeterministic` in the title when the output changes between runs (the UI then skips the exact diff).
3. Add the lab number to a topic in `web/frontend/js/labindex.js` (`LAB_TOPIC_DEFS`); unlisted labs show up under "Other".
4. A new directory also needs to be added to `DIRS` in the `Makefile` and in `web/backend/config.py`.

## Theory + quizzes: `source/theory/<group>/NN-topic.md`

The folder is the group (`c`, `cpp`, `linux`, `alp`, `build-kernel`, `design-patterns`, `tricky`; names in `THEORY_GROUPS` in
`web/backend/config.py`), the `NN-` prefix the order. The topic id is `<group>/<topic>` without the prefix, e.g. `linux/thread-sync`,
so renumbering a file does not lose anything.

A group may have subfolders, shown as a level between the group and its topics:

```
mathematics/                        Mathematics
├── images/
└── linear-algebra/                   Linear Algebra        name made from the folder name (01- prefix: order only)
    ├── 01-geometric-vectors.md         Geometric vectors   the "# " title of the file
    └── 02-matrices.md                    I. … II. …        its "## " parts
```

A folder name with a capital letter or a space is shown as it is (`AWS Basics/`). The subfolder is not part of the id
(`mathematics/geometric-vectors`), so a file can be moved inside its group without losing progress;
file names must be unique inside a group (`make check` reports it). A moved file needs its image paths updated:
`../images/name.png` for an `images/` folder one level up.

```markdown
---
tags: [linux, threads, mutex]
---

# Topic title

## Part
… any markdown: tables, code blocks …

### Section
…

## Quiz

### Question text {#linux-thread-017}
```c
optional code shown with the question
```
- [ ] wrong option
- [x] right option          (several [x] = "select all that apply")
- [ ] wrong option
> Explanation shown after answering.
```

### Outline of the theory part: I → 1 → a

The web UI numbers the theory automatically, so **never type the numbers yourself** (inserting a section later would
mean renumbering everything by hand):

| You write | Shown as | Use it for |
| --- | --- | --- |
| `## Title` | **I.** II. III. | a part of the topic |
| `### Title` | **1.** 2. 3. (restarts in every part) | a section, when a part is long |
| `- point` right under a `##` | 1. 2. 3. | the points of a short part |
| `- point` under a `###` | a. b. c. | the points of a section |
| `  - sub-point` (indented 2 spaces) | one level deeper: 1 → a → i | details of a point |

```markdown
## Threads                          →  I. Threads
### Creating threads                →    1. Creating threads
- pthread_create(...)               →       a. pthread_create(...)
  - returns 0 or an error code      →          i. returns 0 or an error code
- pthread_join(...)                 →       b. pthread_join(...)
### Cancellation                    →    2. Cancellation
```

`#` is the title of the topic: use it once. A `####` inside a section is numbered
1.1, 1.2… but not listed in the sidebar; `#####` has no number.

Every file uses this form. The old one (a `## Theory` line after the title, then `###` for a part and `####` for a section)
is still read, e.g. in personal notes, but `make check` warns about it.

- Start each point with the **key term in bold**, then the explanation: `- **Detached thread**: cleans up by itself…`.
- Tables and code blocks can go anywhere; they are not numbered.
- All of standard markdown works, as in VS Code's preview (same parser): `*italic*`, `**bold**`, `~~struck~~`, `- [ ]` task lists,
  nested lists and quotes, `---` rules, tables with alignment (`:-:`, `--:`), links, and formulas `$x^2$` / `$$…$$`. Differences:
  a line break in a paragraph is kept, and the only HTML tags are `<br> <u> <sub> <sup> <kbd> <mark>` (others show as text).
  To show a special character as it is, write `\*`, `\$`, or `\|` inside a table.
- Definitions, theorems, notes: a quote that starts with bold text ending in `.` or `:` is set off in the accent color:
  `> **Definition (vector).** A vector is…`. No space before the closing `**`, and an empty line after the quote.
- `✅` and `❌` show as plain ✓ and ✗ in the colors of the page.
- Images: put the file in an `images/` folder next to the markdown file and write `![caption](images/name.png)`
  (png, jpg, gif, webp or svg). The path is relative to the markdown file, so VS Code's preview shows it too.
  Avoid spaces in file names (or write them as `%20`). `make check` warns when an image file is missing.
  To set the width, end the caption with `|400` (pixels) or `|60%` (share of the text width): `![caption|400](images/name.png)`.
  Only the web UI applies it; VS Code's preview shows the original size. Inside a table write `\|400`.
- Step diagrams: a code block named `flow`, one step per line, becomes numbered boxes joined by arrows:
  ````markdown
  ```flow
  Clean, transform and process the data
  Choose a framework and write the code
  Evaluate the model and deploy it
  Monitor and maintain the model
  ```
  ````
- More than about 9 points in one part (`##`) → split it into sections (`###`) (`make check` warns).
- The sidebar of the Theory tab lists each topic's parts (`##`) (and the theory index shows them under each topic);
  the part being read also shows its sections (`###`).
- VS Code's preview (Ctrl+Shift+V) shows plain bullets; the numbers only appear in the web UI.

### Other rules

- The `tags:` block at the top is optional; tags apply to the topic, its sections and its questions, and are the
  filter chips on the search page. Use lowercase words joined with `-` (e.g. `smart-pointers`).
- Options are shuffled, so don't write "both of the above".
- **`{#id}` is the question's permanent id**: your answers and "got it wrong" history are stored under it.
  Edit the question text freely, but never change or reuse an id.
- Write new questions **without** an id and run `make ids`: it appends the next free id (same prefix as the rest of the file).
- `make check` reports missing/duplicate ids, questions with no right option or fewer than 2 options, and missing explanations.

## Renaming or moving things

Lab ids, topic ids and question ids are keys of the progress stored in the browser. When you rename one, add a file
`migrations/YYYY-MM-DD-what.json`:

```json
{ "labs": { "old/lab": "new/lab" }, "topics": { "old/topic": "new/topic" }, "questions": { "old-id": "new-id" } }
```

The web UI applies each file once (it remembers which ones it applied).
