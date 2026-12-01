# Development log, part 3

Part 3 of the development log. It follows [part 2](DEVLOG2.md). The decisions made in the log are listed in
[DECISIONS.md](../DECISIONS.md).

- [2026-12-02](#2026-12-02)

## 2026-12-02

### 00:14:10: drafts of requirements, tests in a browser, rules for the database and the code, and migrations

#### What changed

- **Why.** Seven things were asked for, to be done without stopping for questions: drafts of requirements for
  everything the program does that no requirement covers; tests for the requirements and the drafts; new rules
  from the document `temp/PostgreSQL TypeScript best practices.md`, which Git leaves out; a project that follows
  them; no function with a CRAP over 10; no duplication of 0.8 or more; and no dead code.
- **Drafts.** `documentation/REQUIREMENTS-DRAFT.md` is new. It holds drafts 93 to 321, 229 lines under eleven
  headings, each one thing, with "will", answerable with yes or no (Rules 27 to 30). The numbers go on from
  requirement 92, so a draft keeps its number when it is moved. `REQUIREMENTS.md` was not changed (Rule 2).
- **Rules.** Rules 33 to 56 were added to `RULES.md`: 33 to 38 on tables (keys, `NOT NULL`, indexes, declared
  facts, types, migrations), 39 to 44 on statements (bound values, forbidden forms, no statement for each row,
  check with its write, one transaction, bounded waits), 45 to 48 on safety (who may open a route, secrets,
  password hashes, pinned packages), 49 to 53 on TypeScript (strict compiler, no silencing, checked input,
  promises, errors) and 54 to 56 on running (stopping, the PostgreSQL of the tests, supported versions).
- **Migrations (Rule 38).** `sql/schema.sql` became `sql/migrations/0001-first-tables.sql`, unchanged.
  `migrate` in `src/store.ts` applies the files of `sql/migrations/` in order, each once and in a transaction
  of its own, and writes their names in the table `migration`; the statements for that are in the new
  `sql/ledger.sql`. Two programs that start at once wait for each other on an advisory lock. `config/app.json`
  has `migrations` and `ledger` in place of `schema`.
- **Types, keys and indexes (Rules 33, 35, 37).** `sql/migrations/0002-types-keys-indexes.sql` makes every key
  `bigint`, every date `date`, every time of day `time`, and `session.expires_at` and `signin_failure.at`
  `timestamptz`; gives `signin_failure` a primary key; and adds the indexes `recurrence_by_customer`,
  `session_by_account`, `regular_by_cleaner` and `signin_failure_by_username`. The views `staffing`, `blocked`
  and `cleaner_cities` are made again with their columns named. `types` in `src/store.ts` hands the code a
  date as `2026-12-01` and a time as `08:00`, as before, and a key as a number.
- **Locks (Rule 42).** The triggers `refuse_blocked` and `free_absent` lock the row of the cleaner first, and
  `free_moved` the rows of the cleaners of the shift, so two writers at once cannot both pass the check.
- **Statements (Rules 40, 41, 43).** No statement uses `SELECT *`, `NOT IN`, `= NULL` or `OFFSET`.
  `shift.seated` and `shift.candidates` read the cleaners of all the shifts of a week at once, in place of
  `shift.assigned` and `shift.free` for each shift; `recurrence.due` returns the address, so no shift asks for
  it. A failed sign-in, a new session, and a changed shift with its recurrence are each one transaction.
- **Bounded waits (Rule 44).** `config/app.json` has `poolSize`, `connectSeconds`, `statementMilliseconds`,
  `lockMilliseconds` and `idleTransactionMilliseconds`, and `connect` in `src/store.ts` sets them.
- **Compiler (Rules 49 to 51).** `config/tsconfig.json` has `noUncheckedIndexedAccess` and checks `src/`;
  the new `config/tests.tsconfig.json` checks `tests/` without that flag, and `npm run check` runs both. No
  `as` but `as const`, no `!` and no `any` is left in `src/` or `tests/`. `toConfig` in `src/config.ts` and the
  new `toSeed` in `src/domain/seed.ts` check the settings and the seed where they enter.
- **Promises and stopping (Rules 52 to 54).** The listener of `src/web.ts` hands a failure to the response
  it belongs to. `src/main.ts` waits for `SIGTERM` or `SIGINT` and then calls `closeApp` in `src/app.ts`, which
  finishes the open requests and closes the database. `openStore` closes its connection when the start fails;
  before, a migration that failed left the process hanging. `hashPassword` and `verifyPassword` in
  `src/domain/password.ts` no longer hold up other requests while they reckon.
- **Packages (Rule 48).** The workflow and the documents install with `npm ci --ignore-scripts`.
- **A finding of the tests.** `strong` and `dt` were set bolder than Nunito Sans Bold, against requirement
  87. `public/style.css` now gives `strong` the weight of its surroundings, and `dt` no weight of its own.
- **Dead code.** Seventeen names are no longer exported, since no other file used them, among them `Params`,
  `compile`, `escape`, `parseCookies` and `crawl`. The texts `overview.shift` and `overview.status` were taken
  out of the three locales. `seconds` in `src/handlers/outcomes.ts` gave way to `after`.
- **Tests.** 298, up from 42. The old 42 keep their names; Tests 40 to 42 are now 285 to 287. New: 10 in the
  six old files, 173 in the seven files of the new `tests/pages/`, 62 in the two of the new `tests/browser/`,
  and 11 in `tests/rules.test.ts`, for Rules 33, 35, 37, 38, 40, 44, 48, 50, 52 and 53. Every requirement 0 to
  92 is now cited by a test, and 203 of the 229 drafts. The browser tests open the pages in a headless Chrome
  over its DevTools protocol, with the `WebSocket` of Node.js and no new package: `tests/support/browser.ts`
  drives the tab, and `tests/support/probes.js` holds the questions asked inside the page. A number now has
  three digits in a name, and follows the order of the `test` command of `package.json`.
- **Checked.** All 298 tests passed, with `npm run check`. Each new test was seen to fail on a matching break
  of the code, the view or the style sheet, and the break was undone; the exceptions are under Not done. The
  migration was tried on a copy of a database of 46,372 shifts: the counts and a checksum of the rows were the
  same before and after, a second start applied nothing, and the columns had the new types. Two sessions of
  `psql` that assigned one cleaner to overlapping shifts at once: the second waited and was refused; the
  same for an absence against an assignment. crapper: 9.6 at most (`compile`), then 8.7 and 8.0. dryer at
  0.8 on `src/`: nothing. mutator on
  `src/store.ts`, one mutant at a time: 15 of 20 were caught. A first run, with a mutant for each core, said
  20 of 20, but it filled the connections of PostgreSQL ("too many clients already"), so tests failed for
  that reason; two of its catches were tried by hand and all tests passed. The test schemas that the runs left
  behind, 5,833, were dropped.
- **Documents.** `TESTS.md`: written anew for 298 tests. `MAINTAINER.md`: the new chapter "Changing the
  tables"; migrations in place of `sql/schema.sql`; the settings of the waits; types of dates and keys; the
  tests of `tests/pages/` and `tests/browser/`, the browser they need, probes and drafts; stopping; the new
  rules for changing the code; `npm ci --ignore-scripts`. `TERMINOLOGY.md`: draft requirement, migration,
  ledger, browser test, probe. `AGENTS.md`: the browser tests, migrations, drafts, Test 287. `README.md`:
  `npm ci --ignore-scripts`. `DECISIONS.md`. The log: this part, part 3, was started, since part 2 is full.
- **Replaced.** From 2026-12-01 14:45:01, in
  [the program runs on PostgreSQL](DEVLOG2.md#144501-the-program-runs-on-postgresql): `sql/schema.sql` making
  what is missing at every start; dates and times kept as text. From 2026-11-30 13:40:08, in
  [the first version](DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested): the numbers of the
  tests following the names of their files.
- **Rules.** 33 to 56 are new. After they were written, three were worded more narrowly, to say what was
  meant and what the program does: Rule 41 speaks of statements that read; Rule 43 of the writes of one action
  of a user; Rule 54 of an error that no code handles. See Questions 2 to 4.

#### How the rules were read

- **Rule 34.** The columns that may be empty were kept: each has a meaning when empty, such as a shift made
  by no recurrence, a recurrence without a last day, or an account that is no cleaner's.
- **Rule 36.** The facts declared are those the database can know: overlap, absence, keys, and what must not
  be empty. The city of a customer is read from the address by the program, so the database cannot check it.
- **Rule 41.** `generate` in `src/domain/roster.ts` and the seed still write once for each shift they make.
- **Rule 43.** `extendRecurrences`, which runs before a handler, is a transaction of its own: upkeep, not a
  part of what the user did.
- **Rule 45** was already kept by `src/routes.ts`, **Rule 47** by scrypt, **Rule 55** by the PostgreSQL 17 of
  development and of the workflow, and **Rule 56** by Node.js 22 and PostgreSQL 17.
- **Rule 46.** `seed/demo.json` holds the demo passwords and stays out of the repository, as before.
- **Rule 49.** "The code of the program" was read as `src/`. With `noUncheckedIndexedAccess` the tests had 353
  errors, nearly all where a test takes the first of a list it has just made.
- **Rule 54.** A request that fails is answered with status 500 and logged, and the program goes on. An error
  outside a request ends the program, as Node.js does by itself.

#### Assumptions

- **A draft describes the program as it is,** not as it was asked for in words; where the two differ, the
  difference is a question below.
- **A draft about looks is tested in Chrome only,** in one size of window unless it names another.
- **A test that proved a draft twice was removed** (Rule 5): the slot of the week pressed for a shift with
  regular cleaners, which Test "new one-off shift is assigned the regular cleaners" already proves.

#### Not done

- **Drafts without a test,** 26: 110, 126, 132, 133, 134, 136, 138, 153, 160, 165, 167, 169, 170, 241, 259,
  268, 278, 280, 281, 282, 284, 305, 316, 317, 319 and 321. Most are about colour, place or timing that needs
  a state the fixture lacks (an ended unassigned shift, a crowded cell, a slow page, midnight) or a probe not
  yet written. 160 is shown by the tests that read the assigned cleaners from the customer page.
- **Weak tests.** These prove less than their names say: the cleaners listed by name and the list of own
  shifts ordered by time (the fixture is already in that order); the search of several words; the choice of
  location without a new page; nothing removed before the user confirms; the popup with a vacant seat for
  each cleaner it lacks; the day of a year in a wide window (run at 1440 px); the automatic theme (the dark
  half only); the side panel as a row in a narrow window. Draft 315 is proved in part.
- **Breaks not caught.** "Opening one menu closes the other" is secured twice, by the `name` of the `details`
  and by `menus.js`, so breaking one alone is not seen. Taking the `catch` out of `src/web.ts` is caught by
  `npm run check`, not by Test 296.
- **Rules without a test:** 34, 36, 39, 41, 42, 43, 45, 46, 47, 49, 51, 54, 55 and 56. They were checked by
  reading, 42 by hand as above, 49 by `npm run check`.
- **Stopping was not tried on a signal.** `closeApp` runs at the end of every test, but Windows cannot send
  `SIGTERM` to the program, so `src/main.ts` after the signal was only read.
- **Five mutants of `src/store.ts` live.** Two change nothing that can be seen (`??` to `||` in `sections`,
  and a transaction inside a transaction). Three show what no test proves: that a transaction keeps nothing
  when one of its statements fails (with every transaction turned off, all tests pass; no request can be
  made to fail halfway); that a failed start closes its connection (tried by hand with a migration that
  fails); and that notices of the database are not printed.
- **mutator was run on `src/store.ts` only,** and only one mutant at a time gives a result to trust. The
  other files changed here, among them `src/domain/seed.ts`, `src/config.ts` and `src/web.ts`, were not run.
- **The workflow was not run.** `.github/workflows/checks.yml` could not be tried without a push; whether the
  Chrome of GitHub's machines starts as the tests start it is not known.
- **The server was not touched.** The steps of `MAINTAINER.md` for the server were changed and not tried.
- **Only Chrome runs the browser tests.** Firefox was not looked at after the change of `strong` and `dt`.
- **dryer and crapper do not read `tests/` or `public/scripts/`.**
- **Left for a human to delete:** the scratch databases `look_pg1`, `look_pg2`, `look_pg5`, `look_y1`,
  `check30` and `mig_check` of the PostgreSQL of development; the files in `deletion/`; the folder `data/`.
- `check-rules.sh` passes all but Rule 18 for part 2, as before; see Question 1.

#### Questions

1. **Part 2 of the log is over its limit.** It holds the one day 2026-12-01, in 1,293 lines; Rule 22 forbids
   parting a day and Rule 18 more than 1000 lines. This part starts with a new day. Should a day be allowed
   to be parted at a section, or part 2 be left as it is?
2. **Rule 41, reads only.** Should writing once for each shift made, in `generate` and the seed, be allowed?
   One statement for many rows is possible, at the cost of plainer code.
3. **Rule 43, one action of a user.** Should the upkeep of recurrences be in the transaction of the request
   that happens to set it off? Proposal: no.
4. **Rule 54, an error that no code handles.** Should a failed request stop the program? Proposal: no.
5. **Practices left out of the rules.** Backups and restoring to a moment, a standby, alerts, types of rows
   made from the tables, a described API with pages by cursor and keys against double sending, a role of
   its own for migrations, a role with the least rights, and TLS with SCRAM. Development and the workflow
   use a superuser without a password on the machine itself. Should any of these be a rule for the demo?
6. **Rule 49 and the tests.** Should the tests also pass `noUncheckedIndexedAccess`? It means 353 changes.
7. **Requirements 91 and 92 say 84rem;** the style sheet puts the parts beside the week from 110rem. Which
   holds? The tests look at a window of 1920 px.
8. **Requirement 49.** A shift shows its city in every schedule but that of a day, where the address stands
   alone. Should the day show it too?
9. **Requirement 33.** A refused assignment, sent from a popup, is answered with a page of its own that says
   why and links back (drafts 295 and 296), not with the error below the form. Is that enough?
10. **Requirement 11.** The customer page shows the shifts of a week in a grid, not a list of the upcoming
    shifts. Should the requirement follow the page?
11. **More cleaners than needed.** A request made by hand can assign more cleaners than a shift needs; the
    pages offer no such thing, and the database does not forbid it (Rule 36). Should it?
12. **The city of a customer** is read from the address, so only the code checks it when a cleaner is
    assigned (Rule 36), and a regular cleaner may be added from outside the city. Should a customer get a
    column for the city?
13. **An ended shift** can still be changed by its address, though no page offers it. Should it be refused?
14. **A customer without an upcoming shift** counts as unassigned in the overview. Is that meant?
15. **An absence is marked in a cleaner's schedule of a week,** not in that of a month. Should the month
    mark it too?
16. **A moved shift frees the cleaners it blocks** without saying so. Should the supervisor be told?
17. **Signing in** takes longer for a username that exists than for one that does not, which tells them
    apart. Should the program hash a password in both cases?
18. **`clock.js` loads a page with a grid anew at midnight,** also while a popup is open. Is that wanted?
19. **The drafts.** Which of drafts 93 to 321 are to become requirements?
20. **Still open:** the questions of 2026-12-01 20:57:18, 20:32:11, 19:50:31 and 16:41:29 in
    [part 2](DEVLOG2.md).

### 00:15:51: mutator runs one mutant at a time

#### What changed

- **Why.** The first run of mutator in the section above reported mutants as caught that were not, because
  its tests, run for many mutants at once, filled the connections of PostgreSQL.
- **`AGENTS.md`.** Under ub-mode it now says to run mutator with `--max-workers 1`, and to drop the test
  schemas it leaves in the database of the tests.
- **Tests.** 298, unchanged.
- **Checked.** All 298 tests passed once more, with `npm run check`, and no test schema was left.
  `check-rules.sh` passes all but Rule 18 for part 2.
- **Documents.** `AGENTS.md`. `DECISIONS.md`.
