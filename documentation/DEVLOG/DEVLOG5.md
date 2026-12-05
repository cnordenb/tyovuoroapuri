# Development log, part 5

Part 5 of the development log. It follows [part 4](DEVLOG4.md). The decisions made in the log are listed in
[DECISIONS.md](../DECISIONS.md).

- [2026-12-04](#2026-12-04)
- [2026-12-05](#2026-12-05)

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
