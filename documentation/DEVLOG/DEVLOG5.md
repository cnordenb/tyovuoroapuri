# Development log, part 5

Part 5 of the development log. It follows [part 4](DEVLOG4.md). The decisions made in the log are listed in
[DECISIONS.md](../DECISIONS.md).

- [2026-12-04](#2026-12-04)
- [2026-12-05](#2026-12-05)
- [2026-12-14](#2026-12-14)

## 2026-12-04

### 10:11:18: the local setup of README.md gives every step to start the database and the program

#### What changed

- **Why.** `npm start` stopped with `ECONNREFUSED` on port 5433, as the PostgreSQL of development was not running.
  The Local setup of `README.md` named a PostgreSQL 17 database at the address of `config/app.json`, but not how
  to make one, that it must be running, nor what `ECONNREFUSED` means. Those steps were only in the chapter
  PostgreSQL of `MAINTAINER.md`, which names the folder of this machine.
- **Local setup.** It now has three parts, for Windows in PowerShell. "Once": Node.js, the zip of PostgreSQL 17
  unpacked into `..\postgresql\pgsql`, then `npm ci --ignore-scripts`, `initdb` with UTF-8 and the collation `C`,
  port 5433 and `localhost` added to `postgresql.conf`, `pg_ctl start`, `createdb` of `tyovuoroapuri` and
  `tyovuoroapuri_test`, and the seed file copied from the tests' fixture. "Each time": `pg_ctl start` with
  `-t 600`, `npm start`, what `ECONNREFUSED` means, and `pg_ctl stop` before shutting the computer down. "Using
  it": the text that was there before.
- **Why `-t 600`.** The server had stopped on 2026-12-03 at 23:30:36 with the exception `0xC000026B`, which
  Windows gives when a session logs off or shuts down. The next start ran its recovery first: the files of the
  data folder were synced for about 200 seconds and the log was replayed for about 40. `pg_ctl` gives up after
  60 seconds by default and says the server did not start in time, while it goes on starting.
- **Tests.** Unchanged; only `README.md` changed.
- **Checked.** The commands of "Once" were run on a new data folder in a temporary folder outside the project,
  with port 5499: `initdb`, the two lines of `postgresql.conf`, `pg_ctl start`, `createdb` and `pg_ctl stop` all
  succeeded, the database had the encoding UTF8 and the collation `C`, and the server listened on `localhost`
  only.
- **Documents.** `README.md`: Local setup. `DECISIONS.md`.

#### Not done

- `npm start` was not seen to serve a page. After the recovery the server was ready at 10:10:29; when the
  program connected at 10:10:47, a new server process ended with the exception `0xC0000142` and the server shut
  down again. Why is not known. The server had been started from a shell of a tool, not from a terminal of the
  user; a start from a terminal of the user may behave otherwise. The server was left stopped.
- The download and unpacking of PostgreSQL were not tried; this machine already had them.
- No steps were written for Linux or macOS. `MAINTAINER.md` covers a Linux server.
- `..\postgresql\start.cmd` runs `pg_ctl` without `-t`, so after a crash it too gives up after 60 seconds. It is
  not part of the project and was not changed.
- About 61,000 files of the data folder belong to one database. It was not looked into which, nor whether
  schemas left by mutator make them; the syncing after a crash takes long because of them.

### 10:20:52: npm start prints the address the program is running at

#### What changed

- **Why.** `npm start` printed nothing when the program was ready, so the address to open had to be found in
  `README.md`.
- **The start message.** `src/main.ts` waits for the server to listen, then prints the setting
  `listeningFormat` of `config/app.json` filled with the host, the port and the base path of the settings:
  "Työvuoroapuri is running at http://127.0.0.1:8317/työvuoroapuri (Ctrl+C stops it)". The text is in the
  settings, not in the code (Rule 31). `src/config.ts` checks the new setting as text.
- **Correction** of the section
  [the local setup of README.md gives every step to start the database and the program](#101118-the-local-setup-of-readmemd-gives-every-step-to-start-the-database-and-the-program),
  whose Not done said that why the server stopped at 10:10:47 with `0xC0000142` was not known. It was
  reproduced on the temporary server of port 5499: a server started by `pg_ctl` from a shell of a tool runs
  until that shell is ended by force, and then every new connection ends a server process with `0xC0000142`
  and the server shuts down. The server of 10:10:29 had been started from such a shell, ended before 10:10:47.
  The steps of `README.md` start the server from a terminal of the user, which this does not apply to.
- **Tests.** Unchanged. No requirement covers what `npm start` prints, so no test was written (Rule 25).
- **Checked.** `npm run check` passes. The program was started with `DATABASE_URL` set to a database of the
  temporary server of port 5499: it filled the database from `seed/demo.json`, printed the line above, and
  `/tyovuoroapuri/` answered 308. The program and the server were stopped. The 14 tests of
  `tests/rules.test.ts` passed, Test 369 among them. `check-rules.sh` passes.
- **Documents.** `README.md`: Each time, the line printed. `MAINTAINER.md`: step 7 of setting up the server,
  which said the program prints nothing, and the row of `src/main.ts`. The day 2026-12-04 was moved whole into
  the new part `DEVLOG5.md`, as part 4 would have passed 1000 lines (Rule 22), and the link of `DECISIONS.md`
  to it was mended. `DECISIONS.md`.

#### Not done

- The whole of `npm test` was not run: it needs the PostgreSQL of development, which is left stopped after
  its crash; it is to be started from a terminal of the user.
- The program listens on `127.0.0.1` only, so the address printed is not reachable from another device. Making
  it reachable would change `host`; that was not done.

#### Questions

1. **A requirement for the start message.** Without one no test may cover it (Rule 25). Should a requirement
   such as "When the program has started, it will print the address it is running at." be added to
   `REQUIREMENTS.md`? Proposal: add it, and a test that starts the program and reads the line.

### 15:43:47: a release workflow for Forgejo puts master on the Raspberry Pi

#### What changed

- **Why.** A version was put on the server by hand, with `git pull` and a restart over SSH. The website
  nordenbrink.fi is released by Forgejo on the Pi and a runner on the development machine; the same was to be
  set up for this project.
- **The workflow.** `.forgejo/workflows/release.yml` runs on every push to Forgejo, on the runner with the label
  `pc`, in WSL's Ubuntu on the development machine: the rule check, Node.js 22.23.0 (the Pi's), `npm ci
  --ignore-scripts`, `npm run check` and `npm test`. On `master` only, when all passed, it installs the one package
  the program runs with, copies `package.json`, `config`, `locales`, `node_modules`, `public`, `sql`, `src` and
  `views` with `rsync` to `/srv/tyovuoroapuri/` on the Pi as the user `portfolio`, restarts the service and checks
  that it answers on port 8317. `seed/` on the Pi is not among them, so it is kept.
- **What the runner needs.** Its Ubuntu is 26.04, whose own packages offer PostgreSQL 18 only. The tests must run
  on 17, the version of the Pi (Rule 55); PostgreSQL's own repository offers `postgresql-17` 17.12 for Ubuntu
  26.04. The tests also need Chrome at a path of `browser` in `tests/support/setup.json`; the runner had only the
  Chromium of Playwright, at no such path.
- **Tests.** Unchanged.
- **Checked.** The workflow was read as YAML by Python; `check-rules.sh` passes. Which packages and paths the
  runner's Ubuntu has was looked up on it.
- **Documents.** `MAINTAINER.md`: the row of `.forgejo/workflows/release.yml`. `DECISIONS.md`.

#### Not done

- The workflow has not run: the repository is not on Forgejo yet, and the runner has neither PostgreSQL 17 nor
  Chrome. The steps for setting it up were given, not carried out.
- The tests have never run on Node.js 22.23.0; the first run shows whether they pass there.
- The first chapter of `MAINTAINER.md`, putting a new version on the server, still gives the steps by hand, and
  the chapter on setting up the server still clones into the home folder. Both are to change once a release has
  gone live.

#### Questions

1. **The first chapter of `MAINTAINER.md`.** Once a push to `master` on Forgejo puts the program live, should the
   first chapter become "push to Forgejo and watch the run", with the steps by hand kept as a fallback? Proposal:
   yes, as it is then the most common task (Rule 8).

## 2026-12-05

### 20:30:30: the runner has what the release workflow needs, and the tests pass there on Node.js 22.23.0

#### What changed

- **The runner.** It was registered again under the account on Forgejo, not under the repository of
  nordenbrink.fi, so that one runner serves the repositories of the account; a release of nordenbrink.fi ran on
  it. Its Ubuntu got PostgreSQL 17.12 from PostgreSQL's own repository, on port 5433, open without a password
  from `localhost`, with the database `tyovuoroapuri_test` in the collation `C`, and Google Chrome 158 at
  `/usr/bin/google-chrome`.
- **Tests.** Unchanged.
- **Checked.** The working tree was copied into the runner's Ubuntu and run as `release.yml` runs it, before
  the copy to the Pi: Node.js 22.23.0, `npm ci --ignore-scripts`, `npm run check` passed, and `npm test` passed
  all 380 tests in 55 seconds. `check-rules.sh` failed at first, as the copy had no `.git`, from which the
  script lists the files; with a Git index made in the copy it passed. The checkout of the workflow has `.git`.
- **Documents.** None but this log.

#### Not done

- The workflow itself has not run: the repository is not on Forgejo yet, and the Pi's folder and its rule for
  `sudo` are not made.

## 2026-12-14

### 12:25:53: a script checks on every push that no SQL statement is built from strings

#### What changed

- **Why.** Rule 39 was kept by how `src/store.ts` is made, and nothing checked it: no step of
  `.github/workflows/checks.yml` and no test. A new call of the driver with a text put together in the code
  would have passed every check.
- **The check.** `.github/scripts/check-sql.ts` reads every `.ts`, `.js` and `.sql` file that Git knows. With
  the type checker of TypeScript it finds every call whose declaration lies in the driver, whatever the variable
  is named: 11 now, in `src/store.ts` and `tests/support/harness.ts`. A call that is not `unsafe`, `begin`,
  `describe`, `values`, `end` or `postgres` itself fails as not known, a tagged template among them. The text
  given to `unsafe`, and to `begin` before its function, is followed back to its origin: through a constant to
  its value, through a parameter to every call of its function, through a destructured name or a field to
  every object and assignment that writes the field. A way back that ends at a text written whole, such as a
  line of `tests/support/setup.json`, passes. One that ends at a `+`, a template with a value, a variable that is
  not a constant, or a call of a function fails, with the file and the line.
- **Two trusted functions.** `readText` of `src/config.ts`, which reads a file, and `numbered` of `src/store.ts`,
  which writes `$1` for `:name`, are named under `trusted` in `check-sql.json`; the check does not look into
  them.
- **The SQL files.** In each of the 8 files of `sql/` the check fails on `EXECUTE` that is not followed by
  `FUNCTION` or `PROCEDURE`, as that builds a statement inside the database. It counts the named statements,
  69 now, and prints the count.
- **Two exemptions.** `start` in `tests/support/harness.ts` makes and removes the schema of a test with
  `format(namespace.create, name)` and `format(namespace.drop, name)`. Both are built statements. The name of a
  schema cannot be a value in PostgreSQL, and the name is 16 hexadecimal digits made by the harness. They are
  listed under `exempt` in `check-sql.json`, by file and exact text, and each run prints them as `skip`.
- **Where it runs.** A step of its own after the type check, in `.github/workflows/checks.yml` and in
  `.forgejo/workflows/release.yml`, where a failure also stops the release. By hand:
  `node .github/scripts/check-sql.ts`, with the packages installed.
- **The script as code.** Its texts, names and lists are in `.github/scripts/check-sql.json` (Rule 31).
  `config/tests.tsconfig.json` now includes `.github/scripts`, so `npm run check` checks its types, and
  `rules.scriptFolders` of `tests/support/setup.json` names the folder, so Tests 367 to 369 and 377 to 380 hold
  for it too. It has 161 lines of code, and no function over 20.
- **Tests.** 380, unchanged in number. The check is a script, as `check-rules.sh` is, and not a test.
- **Checked.** The check passes on the code as it is. Nine breakages were made one at a time, and each failed
  with the right file and line, and was undone: a `+` at the call of `unsafe` in `send`; a `+` in the text that
  Test 370 asks; a `Statement` written outside `numbered`; a text changed through a variable; a tagged template
  of the driver; `EXECUTE` in `sql/queries/accounts.sql`; a template in `crowded` of
  `tests/pages/lists.test.ts`; `+=` on the field `text`; a variable that is not a constant. `npm run check`
  and `check-rules.sh` pass, and `npm test` passed all 380 tests. dryer found no code written twice.
- **Documents.** `MAINTAINER.md`: the check in the chapter SQL, with what each message asks for; the rows of
  the two new files and of `config/tests.tsconfig.json`; two lines of the rules for changing the code.
  `TESTS.md`: the folder in the expectations of Tests 367 to 369, 377, 379 and 380. `TERMINOLOGY.md`: SQL
  statement, driver, built statement. `AGENTS.md`: the command, and that a change is done when it passes.
  `DECISIONS.md`.

#### Not done

- Neither workflow has run with the new step; nothing was pushed.
- No test runs the script (Rule 25), so crapper has no coverage for it and its CRAP scores are not under 10: the
  highest complexity is 10, of `callers`. mutator was not run on it for the same reason.
- The check follows a text only in the ways named above. It does not see a text handed to the driver through
  `unsafe.call(...)` or `Reflect.apply`, nor a function that is passed on as a value and called under another
  type; and it believes `readText` and `numbered` without reading them.
- The statements kept in `tests/support/setup.json` pass as texts written whole. Whether they should move to
  `.sql` files was not looked into.

#### Questions

1. **The two exemptions.** The statements that make and remove the schema of a test are built with `format`, as
   the name of a schema cannot be a value. Should they stay exempt, or be made in another way, such as with the
   driver's own quoting of a name, which would put SQL into `harness.ts` against Rule 31? Proposal: they stay
   exempt.
2. **Constants in a statement.** Rule 39 says "every value". The statements of `sql/queries/` hold constants
   such as `'oneoff'`, `'YYYY-MM-DD HH24:MI'` and `LIMIT 1`. The check reads them as part of the text, not as
   values. Should a constant be a `:name` too? Proposal: no, as nothing that comes from outside can reach it.

### 12:34:01: the check of SQL ends with a table of the files that hold statements

#### What changed

- **The table.** `.github/scripts/check-sql.ts` printed one line with two counts when it passed. It now always
  ends with a table: a row for every file that holds statements, the columns `queries` and `unparameterised`,
  and a last row `total`. Now 10 files, 82 queries and 2 unparameterised. The lines `FAIL` and `skip` still
  come before it, and the check still fails on a built statement that is not exempt.
- **What is counted.** A file of `sql/queries/` and `sql/ledger.sql` count their named statements. A migration
  counts as one, as it is run whole. A file of code or JSON counts each text that reaches the driver from it: a
  text written whole, of which `tests/support/setup.json` has 8, or a built statement.
- **The exempt statements are counted as unparameterised,** as they are built: `tests/support/harness.ts` shows
  2 of 2, and the total is 2 while the check passes.
- **More kinds of script.** `scripts` of `check-sql.json` also names `.mts`, `.mjs`, `.cts` and `.cjs`, so a
  file of such a kind would be read without a change of the check.
- **Tests.** 380, unchanged.
- **Checked.** The check passes and prints the table. With a `+` put into the text that Test 370 asks, it
  failed, a row of `tests/rules.test.ts` showed 1 of 1 and the total 3; the `+` was taken out. `npm run check`
  and `check-rules.sh` pass, and the 14 tests of `tests/rules.test.ts` pass.
- **Documents.** `MAINTAINER.md`: the table, in the chapter SQL. `DECISIONS.md`.

#### Not done

- The whole of `npm test` was not run again; only `tests/rules.test.ts`, as no other test reads what changed.
- The questions of 12:25:53 are still open.

### 12:53:11: the schema of a test is made by a statement the driver quotes, and no statement is exempt

#### What changed

- **Answers.** Of the questions of 12:25:53, in
  [a script checks on every push that no SQL statement is built from strings](#122553-a-script-checks-on-every-push-that-no-sql-statement-is-built-from-strings):
  the two statements do not stay exempt; they are made with the driver's own quoting of a name, and Rule 31
  was amended to allow that in `harness.ts` (1). Question 2, on constants in a statement, is still open.
- **Rules.** Rule 31 now ends: "For the scope of ensuring rule 39 compliance, harness.ts has exemption from
  this rule."
- **The harness.** `start` in `tests/support/harness.ts` makes and removes the schema of a test with two
  templates that the driver tags, the name given through the driver's `identifier`, which quotes it. They were
  built with `format` from `namespace.create` and `namespace.drop` of `tests/support/setup.json`; those two
  texts were removed from it.
- **The check.** `.github/scripts/check-sql.ts` passes a template that the driver tags and counts it as a query,
  as the driver sends what is put into it as values; it failed on one as a call not known. `identifier` is
  named under `harmless` in `check-sql.json`. A call of the driver inside such a template is still checked by
  itself. The list `exempt`, the line `skip` and what read them were removed. The table now shows
  `tests/support/harness.ts` with 2 queries and 0 unparameterised, and a total of 82 and 0.
- **Test 369.** It passes a text of two words only inside a template with a tag, and only in the files of the
  new `rules.statementFiles` of `tests/support/setup.json`, which names `tests/support/harness.ts`.
- **Tests.** 380, unchanged in number. Test 369 changed; the lines of Tests 367 to 380 moved by 8.
- **Checked.** `npm test` passed all 380 tests, each in a schema made and removed by the new statements.
  `npm run check`, `check-rules.sh` and the check of SQL pass. Four breakages were made one at a time and
  undone. A plain text of two words in `harness.ts`: Test 369 failed. A template tagged by the driver in
  `src/store.ts`: Test 369 failed. `unsafe` with a text joined by `+` inside the template of `start`: the check
  of SQL failed at line 65 as built. The driver called as a function inside that template: the check failed
  at line 65 as a call not known.
- **Replaced.** The two exemptions of
  [a script checks on every push that no SQL statement is built from strings](#122553-a-script-checks-on-every-push-that-no-sql-statement-is-built-from-strings),
  and that an exempt statement is counted as unparameterised, of
  [the check of SQL ends with a table of the files that hold statements](#123401-the-check-of-sql-ends-with-a-table-of-the-files-that-hold-statements).
- **Documents.** `MAINTAINER.md`: the chapter SQL, where the two statements of the harness replace the line on
  `skip`. `TESTS.md`: the expectation of Test 369, and the lines of Tests 367 to 380. `DECISIONS.md`.

#### Not done

- Neither workflow has run with the new step; nothing was pushed.
- Schemas left in `tyovuoroapuri_test` by earlier runs that were cut short were not looked for.

### 13:01:25: the check of SQL ends with a line that says OK or NOT OK

#### What changed

- **The last line.** After its table, `.github/scripts/check-sql.ts` prints "0/82 queries are unparameterised:
  OK", the two numbers being the sums of the table, with OK in green. When the first number is over 0 the line
  ends in NOT OK, in red, and the check fails. It replaces the line that counted the failures. The words and the
  colours are in `texts` of `check-sql.json`; the colours are written as the codes a terminal reads.
- **Tests.** 380, unchanged.
- **Checked.** As the code is, the line read 0/82 and OK, and the check passed. With a `+` at the call of
  `unsafe` in `send` it read 1/83 and NOT OK, and the check failed; the `+` was taken out. The codes of green
  and red were seen in the output. `npm run check`, `check-rules.sh` and the 14 tests of `tests/rules.test.ts`
  pass.
- **Documents.** `MAINTAINER.md`: the line, in the chapter SQL. `DECISIONS.md`.

#### Not done

- The whole of `npm test` was not run again, as no other test reads what changed.
- The colours were not looked at in the log of GitHub or of Forgejo; neither workflow has run with the step.

### 13:16:19: a blank line stands between the table of the check of SQL and its last line

#### What changed

- **The blank line.** `verdict` in `texts` of `.github/scripts/check-sql.json` now starts with a new line, so
  the line that ends in OK or NOT OK stands apart from the table.
- **Tests.** 380, unchanged.
- **Checked.** The check was run: the blank line is there, the line read 0/82 and OK, and the check passed.
  Twice before, a new file `src/probe.ts` was made to see what the check finds in a file it has not seen, and
  moved to `deletion/` afterwards: a call of `unsafe` with a `+`, a tagged template and `reserve()` each failed.
- **Documents.** None but this log.

#### Not done

- The tests were not run, as only a text of `check-sql.json` changed. `deletion/` holds two probe files.
