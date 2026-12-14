# Instructions for AI agents

Työvuoroapuri: A work shift management system for a cleaning firm. The supervisor assigns cleaners to the shifts of
customers, and each cleaner sees their own shifts. A demo prototype that holds fabricated data only.

- Stack: TypeScript, run as it is by Node.js 22.18 or newer, with one runtime dependency, `postgres`, the driver of
  the PostgreSQL 17 database: `node:http` for the web server, `node:test` for the tests. `typescript` 5.9 only checks
  the types (`npm run check`). Never `npm install`; `npm ci --ignore-scripts` installs the four packages of the
  hand-written `package-lock.json`.
  Seven scripts run in the browser, `clock.js`, `menus.js`, `finder.js`, `slots.js`, `fold.js`, `chooser.js` and
  `fields.js` in `public/scripts/`, in plain JavaScript; the tests of `tests/browser/` run them in a headless Chrome.
- No data in the code (Rule 31): texts are in `locales/`, pages in `views/`, SQL in `sql/`, settings in
  `config/app.json`, demo data in `seed/`. Test 369 fails on a string of two words or more in a `.ts` file.
- The tables change only by a new file in `sql/migrations/` (Rule 38); a committed migration is never edited.
- A test cites the requirement it proves as "Req. N" in its purpose in `documentation/TESTS.md`.
- Run the tests: `npm test`, with the PostgreSQL of development running (`../postgresql/start.cmd`) and Chrome,
  Chromium or Edge installed (or its path in `BROWSER`)
- Check the rules a script can check: `bash .github/scripts/check-rules.sh` (Git Bash on Windows)
- Check that no SQL statement is built from strings (Rule 39): `node .github/scripts/check-sql.ts`

## Read before changing anything

1. `documentation/RULES.md`: how the project must be made. The rules come before any habit or default of yours.
2. `documentation/REQUIREMENTS.md`: what the project must do.
3. `documentation/TERMINOLOGY.md`: the project's words. Use them, in the documents and in the code.
4. The newest part of `documentation/DEVLOG/`: what was done last, what was left undone, and the open questions.
5. `documentation/DECISIONS.md`: what has been decided. Do not reopen a decision without a new reason.
6. `documentation/MAINTAINER.md`, when the change touches code: how the code works.

## Never

- Commit, push, merge, rebase, cherry-pick, or open or merge a pull request (Rule 0). Leave every change in the working
  tree for a human to review and commit.
- Change `documentation/REQUIREMENTS.md` (Rule 2). If a requirement looks wrong, unclear or in conflict with a rule, ask.
- Change `documentation/RULES.md` unless the chief developer asks for that change.
- Name a person or an agent in the development log (Rule 17).
- Rewrite an earlier section of the log. A correction is a new section that says what it corrects.

## A change is done when

1. The tests pass, and what changed is tested, as far as Rules 5 and 25 allow.
2. `TESTS.md` matches the tests: their numbers, files, lines and purposes (Rule 6).
3. `MAINTAINER.md` still explains the code and how to maintain it, its first chapter still first (Rules 7 and 8).
4. `TERMINOLOGY.md` defines every new term (Rule 9).
5. The development log has a section on the change, and `DECISIONS.md` lists every decision in it (Rules 16 to 23).
6. `bash .github/scripts/check-rules.sh` and `node .github/scripts/check-sql.ts` pass.

Then report what was done, how it was checked, and what was not done. "Not done" is never left out to look complete.

## When something is unclear

Do not guess silently, and do not stop at the first doubt. Take the reading that breaks the fewest rules and
requirements, carry it out, and write it under "Questions" in the log's section, numbered, with what the chief developer
needs to decide and a proposal. Ask the same questions in your reply. When they are answered, the next section records
the answers and `DECISIONS.md` the decisions.

## Procedures

Each procedure is a file in `.claude/skills/`. Claude Code loads them by itself; any other agent reads the matching
`SKILL.md` before that task.

| Task | Procedure |
| --- | --- |
| Write in the development log, record decisions and answers, start a new part | `devlog` |
| Add, remove, renumber or describe a test in `TESTS.md` | `tests-doc` |
| Keep `MAINTAINER.md` true after a change | `maintainer-guide` |
| Add or change a term in `TERMINOLOGY.md` | `terminology` |
| Check the project against `RULES.md` and `REQUIREMENTS.md` | `rules-check` |
| Turn a fresh copy of the template into a project, and later fill in the placeholders it left | `project-setup` |
| Write or change code in a language that ub-mode's tools support, see [ub-mode](#ub-mode) | `ub-mode` |

## ub-mode

Code is written and changed by `ub-mode` whenever its tools, crapper, dryer and mutator, support the language: Python,
TypeScript, JavaScript, Go, C, Java, Rust or Clojure. In any other language, use it only when asked, as with
`/ub-mode`. It is copied unchanged from github.com/cnordenb/ub-mode, under the MIT licence in `LICENSE-ub-mode.txt`
beside it. Where it and `RULES.md` differ, the rules win: its log is the development log, its glossary
`TERMINOLOGY.md`, and its tests stay within Rules 5 and 25, so no test is written only to please crapper or mutator.

The tools are not part of the project, and are never copied into it. Run them from clones next to the project's
folder, from that folder, in Git Bash on Windows: `../crapper/crapper`, `../dryer/dryer`, `../mutator/mutator`. For C,
give crapper and mutator the `--coverage-command` in crapper's README, under "C coverage". Where a tool is missing or
does not work for the language, skip it, say so, and name it under "Not done".

Run mutator with `--max-workers 1`. With a mutant for each core the tests fill the connections of PostgreSQL and
fail for that reason, so mutants are reported as caught that are not. Afterwards drop the schemas named `test_` and
a number that it leaves in the database `tyovuoroapuri_test`.

All three tools were tried on small projects on 2026-11-10 under Windows 11, and worked for Python, TypeScript,
JavaScript, Go and C. Java, Rust and Clojure were not tried: Maven, Cargo and the Clojure CLI were not installed.
