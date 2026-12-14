# Decisions

- [Rules, and how they are read](#rules-and-how-they-are-read)
- [Requirements, and how they are read](#requirements-and-how-they-are-read)
- [Code and files](#code-and-files)
- [Tests](#tests)
- [Documents](#documents)

The decisions recorded in the development log in [DEVLOG/](DEVLOG/DEVLOG1.md), by subject (Rule 23). Each ends with the
day it was made, and the time where the log has one, as a link to its entry in the log. Where a later decision replaced
an earlier one, the earlier one is named after it, with its own link.

## Rules, and how they are read

- **Rule 39 is about what the code and the database put together.** A statement is built when its text is made
  by the code, or by `EXECUTE` in the database; a constant written in a statement of a file is part of its text.
  Nothing is exempt. Replaced: the two statements of the tests that make and remove a schema are built with
  `format` and exempt.
  [2026-12-14 12:25:53](DEVLOG/DEVLOG5.md#122553-a-script-checks-on-every-push-that-no-sql-statement-is-built-from-strings)
  [2026-12-14 12:53:11](DEVLOG/DEVLOG5.md#125311-the-schema-of-a-test-is-made-by-a-statement-the-driver-quotes-and-no-statement-is-exempt)
- **The two statements that make and remove the schema of a test are written in `tests/support/harness.ts`,** as
  templates that the driver tags, with the name quoted by the driver's `identifier`; Rule 31 as amended allows
  it there, and Test 369 passes such a template only in the files of `rules.statementFiles`.
  [2026-12-14 12:53:11](DEVLOG/DEVLOG5.md#125311-the-schema-of-a-test-is-made-by-a-statement-the-driver-quotes-and-no-statement-is-exempt)
- **Data, by Rule 31,** are the texts a user reads, HTML, SQL, settings, limits, headers and demo data. Paths of
  routes, names of form fields, of SQL statements and of views, HTTP status numbers and regular expressions are code.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Rule compliance is tested,** as Rule 5 allows, although Rule 25 does not name it.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **No test for a tool's score.** What no requirement covers is not tested to please crapper or mutator (Rule 25).
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Rules 33 to 56 come from the practices of PostgreSQL and TypeScript** that a demo on one machine can
  keep. Backups, a standby, alerts, roles with fewer rights and TLS were left out.
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **Rule 41 is about statements that read.** `generate` and the seed write once for each shift they make.
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **Rule 43 is about one action of a user.** The upkeep of recurrences before a handler is a transaction of
  its own. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **Rule 54 is about an error that no code handles.** A failed request is answered with status 500 and
  logged, and the program goes on. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **Rule 49 holds for `src/`.** The tests are checked with `strict`, without `noUncheckedIndexedAccess`, by
  `config/tests.tsconfig.json`. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **A column may be empty only where that means something** (Rule 34): the cleaner of an account, the last
  day of a recurrence, the recurrence of a shift. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)

## Requirements, and how they are read

- **Every requirement is in `REQUIREMENTS.md`, and no file of drafts is kept.** The draft of 2026-12-03 was
  moved there whole: 0 to 321 under their numbers, and 322 to 362 new. Replaced: requirements are drafted in
  a file of their own, first only what the program does beyond them, then all of them.
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
  [2026-12-03 13:36:10](DEVLOG/DEVLOG4.md#133610-tests-cite-requirements-only-and-no-test-is-set-aside)
- **A requirement that names more than one thing is left whole,** as a split would move the numbers that
  tests cite. Contrast and the size of targets are not requirements: they are qualities (Rule 30), which the
  checklist and its tests hold.
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
  [2026-12-03 13:36:10](DEVLOG/DEVLOG4.md#133610-tests-cite-requirements-only-and-no-test-is-set-aside)
- **Two roles sign in.** The supervisor and the cleaners sign in with a username and a password; a cleaner sees only
  their own shifts. [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **The word is "cleaner",** as in `REQUIREMENTS.md` and `TERMINOLOGY.md`, not "worker".
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **An assignment is for one dated shift,** also when a recurrence made the shift.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Upcoming means not yet ended.**
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **A customer with no upcoming shift counts as unassigned,** below the unassigned customers that have one.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Removing removes for good.** A removed customer, cleaner or recurrence takes its shifts, absences, assignments
  and account with it. [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **A new absence frees the cleaner's shifts on those days,** and a moved shift frees the cleaners it then blocks.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Requirement 5 is read as "will be able to".**
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **The landing page is the schedule, and holds no list.** The overview of customers is on the customers page,
  `/customers`, although Requirement 1 still names the landing page; a cleaner's list of shifts (Requirement 9)
  is on `/myshifts`. A cleaner's schedule holds only their own shifts. Replaced: the overview and a cleaner's
  list on the landing page, below a snapshot.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **A period is a day, a week from Monday to Sunday, or a calendar month,** each whole. The schedule opens on the
  present one and can be browsed to the one before, the one after, and back. Replaced: only today, this week and
  this month. [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
- **A shift of the schedule is ended, ongoing or coming,** as of the moment the page was made. "Upcoming" keeps its
  meaning: not yet ended. An unassigned shift keeps the colour of unassigned when it has ended; only an
  assigned one turns grey. Replaced: every ended shift grey.
  [2026-12-01 20:57:18](DEVLOG/DEVLOG3.md#205718-an-hourglass-turns-while-a-page-loads-a-menu-lies-over-the-schedule-and-unassigned-keeps-its-colour)
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **Requirement 11 is read as met by the week of the customer page:** the upcoming shifts of the week shown
  stand in its grid, and those of later weeks are reached by browsing. The requirement says "list"; its wording
  is asked about.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **Only free cleaners are offered for a shift** (Requirements 20, 21, 66 and 77): the chooser of a seat leaves
  out a cleaner who is blocked or already assigned, and the popup says so when nobody is free.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
- **In a window both narrower and lower than 40rem the whole page scrolls,** the top bar and the side panel
  with it, so that the content has room at a zoom of 400% (WCAG 1.4.10). Requirements 40 and 271 hold in
  every larger window.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)

## Code and files

- **Rule 39 is checked by a script of its own, `.github/scripts/check-sql.ts`,** not by a test: both workflows
  run it on every push, after the packages are installed. It finds the calls of the driver by their types,
  follows each text back to its origin, and trusts two functions, `readText` and `numbered`. Its settings and
  texts are in `check-sql.json` beside it. It ends with a table of the files that hold statements, their
  `queries` and `unparameterised`, a last row `total`, and a line that ends in a green OK or a red NOT OK. A template that the driver tags passes, as the
  driver sends what is put into it as values.
  [2026-12-14 12:25:53](DEVLOG/DEVLOG5.md#122553-a-script-checks-on-every-push-that-no-sql-statement-is-built-from-strings)
  [2026-12-14 12:34:01](DEVLOG/DEVLOG5.md#123401-the-check-of-sql-ends-with-a-table-of-the-files-that-hold-statements)
  [2026-12-14 12:53:11](DEVLOG/DEVLOG5.md#125311-the-schema-of-a-test-is-made-by-a-statement-the-driver-quotes-and-no-statement-is-exempt)
  [2026-12-14 13:01:25](DEVLOG/DEVLOG5.md#130125-the-check-of-sql-ends-with-a-line-that-says-ok-or-not-ok)
- **The TypeScript of `.github/scripts/` is checked as the tests are:** by `config/tests.tsconfig.json`, and by
  Tests 367 to 369 and 377 to 380.
  [2026-12-14 12:25:53](DEVLOG/DEVLOG5.md#122553-a-script-checks-on-every-push-that-no-sql-statement-is-built-from-strings)
- **A push to `master` on Forgejo puts the program on the Pi,** through `.forgejo/workflows/release.yml` on the runner
  of the development machine, after the checks and the tests pass on the Pi's Node.js; the files are copied to
  `/srv/tyovuoroapuri/` as the user `portfolio`, as for nordenbrink.fi.
  [2026-12-04 15:43:47](DEVLOG/DEVLOG5.md#154347-a-release-workflow-for-forgejo-puts-master-on-the-raspberry-pi)
- **`npm start` prints the address the program runs at,** worded by `listeningFormat` of `config/app.json`.
  [2026-12-04 10:20:52](DEVLOG/DEVLOG5.md#102052-npm-start-prints-the-address-the-program-is-running-at)
- **TypeScript on Node.js with one runtime dependency,** the driver `postgres`, and PostgreSQL 17 as the
  database. Pages are built on the server. Replaced: no runtime dependencies, and SQLite through
  `node:sqlite`.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
- **The lockfile is written by hand** for four packages: the driver, and three that only check types;
  `npm ci --ignore-scripts` installs them, at exact versions and without running a script of a package
  (Rule 48), and `npm install` is never used. The server installs the driver alone, with
  `npm ci --omit=dev --ignore-scripts`. Replaced: three packages, and a server that installs nothing.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **The database is PostgreSQL.** The migrations and the statements are written for PostgreSQL 17 alone.
  `src/store.ts` is the only file that knows the driver. Every call of the store answers later and is waited
  for, and `transaction` hands the work a store of its own for the statements that belong together.
  Replaced: SQLite; statements kept in a form that two databases run; a move that waited for answers.
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
- **The tables change by migrations** (Rule 38): numbered files in `sql/migrations/`, each applied once, in
  order and in a transaction of its own, and listed in the table `migration`. A committed migration is
  never edited. Replaced: `sql/schema.sql`, which made what was missing at every start.
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **A key is `bigint`, a date `date`, a time of day `time`, a moment `timestamptz`** (Rule 37). The code
  still gets a date as `2026-12-01` and a time as `08:00`, from `types` in `src/store.ts`. Replaced: dates
  and times kept as text. [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **A trigger that checks a cleaner locks the row of the cleaner first** (Rule 42), so two writers at once
  cannot both pass. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **Every wait on the database has its limit in `config/app.json`** (Rule 44): connections, connecting, a
  statement, a lock, an idle transaction. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **The program stops gently.** On `SIGTERM` or `SIGINT` it finishes its open requests and closes the
  database; a start that fails closes its connection. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **A page reads the cleaners of all its shifts at once** (Rule 41), with `shift.seated` and
  `shift.candidates`. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **PostgreSQL is to run on the Raspberry Pi that runs the program,** not on a server of its own. The Pi is
  a 3B+, with 1 GB of memory: PostgreSQL keeps its small default settings there. Its Raspbian 13 offers
  PostgreSQL 17, the version the schema for PostgreSQL may count on.
  [2026-12-01 13:31:01](DEVLOG/DEVLOG2.md#133101-the-new-database-is-to-run-on-the-same-raspberry-pi-as-the-program)
  [2026-12-01 13:34:05](DEVLOG/DEVLOG2.md#133405-the-raspberry-pi-is-a-3b-so-the-database-must-fit-beside-the-program-in-1-gb-of-memory)
  [2026-12-01 13:41:22](DEVLOG/DEVLOG2.md#134122-the-raspberry-pi-runs-raspbian-13-which-offers-postgresql-17)
- **The driver of PostgreSQL is the package `postgres`,** which has no packages of its own, so the hand-written
  lockfile gains one entry. Rejected: `pg`, which brings about a dozen packages.
  [2026-12-01 13:46:04](DEVLOG/DEVLOG2.md#134604-the-driver-is-postgres-and-development-gets-a-postgresql-17-of-its-own-in-a-folder-beside-the-project)
- **Development and the tests use a PostgreSQL 17 of their own,** unpacked into the folder `postgresql`
  beside the project's folder and started by hand on port 5433. It takes connections from this machine only,
  and so asks for no password. The program uses its database `tyovuoroapuri`, the tests
  `tyovuoroapuri_test`. Rejected: a PostgreSQL inside Node.js for the tests; the PostgreSQL 14 already on the
  machine, which is past its end of life and not the Raspberry Pi's version.
  [2026-12-01 13:46:04](DEVLOG/DEVLOG2.md#134604-the-driver-is-postgres-and-development-gets-a-postgresql-17-of-its-own-in-a-folder-beside-the-project)
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
- **The address of the database is the setting `database`,** and the environment variable that
  `databaseVariable` names, `DATABASE_URL`, replaces it where it is set: the server gives its own address
  there, and `config/app.json` holds that of development.
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
- **Recurrences are extended under a lock.** The statement `recurrence.due` locks the rows it gives, and
  `extendRecurrences` asks again inside its transaction, so that two requests at the same moment do not both
  make the shifts. Without the lock eight requests at once made 740 shifts twice.
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
- **The address is `/työvuoroapuri`,** and `/tyovuoroapuri` redirects to it with 308. Both are settings in
  `config/app.json`. [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **The database enforces the rules of assigning,** with the views `staffing` and `blocked` and three triggers in
  `sql/schema.sql`. [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **A recurrence makes dated shifts 8 weeks ahead,** on every request, each date once.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Accounts are protected** by scrypt hashes, hashed session values, a session value in every form, a limit on wrong
  passwords, and a server that listens on `127.0.0.1` only.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **`tsconfig.json` is in `config/`,** because the main folder already holds 8 files (Rule 14).
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Only fabricated data.** The demo data is in `seed/demo.json`. Its shifts have dates of the calendar year
  2026; only the absences are dated in days from the day the database is filled. Replaced: every date in
  days from that day, which could not put a shift on a chosen weekday of a chosen month.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
  [2026-12-01 20:32:11](DEVLOG/DEVLOG3.md#203211-the-demo-data-covers-the-year-2026-with-15100-customers-each-with-regular-cleaners)
- **The demo data has 15,100 customers, each at an address of its own and each with regular cleaners,** and
  shifts on every day of 2026. The 100 cleaners and the 120 customers of before are kept; 480 customers
  with recurrences and 14,500 with one-off shifts were added. No shift before 2026-12-01 is unassigned.
  [2026-12-01 20:32:11](DEVLOG/DEVLOG3.md#203211-the-demo-data-covers-the-year-2026-with-15100-customers-each-with-regular-cleaners)
- **A shift of the seed file is staffed by the regular cleaners of its customer,** by the same rule as a shift
  made in the program. A recurrence of the file names no cleaners, so the cleaners of a recurring shift
  cannot differ from the regular cleaners. A recurrence of the file may begin in the past, `since`.
  [2026-12-01 20:32:11](DEVLOG/DEVLOG3.md#203211-the-demo-data-covers-the-year-2026-with-15100-customers-each-with-regular-cleaners)
- **The seed file is not in the repository.** `seed/` is left out by Git, because the file holds passwords in plain
  text; it is copied by hand to where the program runs.
  [2026-11-30 14:30:38](DEVLOG/DEVLOG1.md#143038-the-seed-file-is-kept-out-of-the-repository)

- **A language is shown as its flag and its own name, in one dropdown menu** with a globe as its label, a `details`
  element without script. The flags are SVG pictures in `public/flags/`, because Windows shows emoji flags as
  letters. Replaced: flags without names.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
  [2026-11-30 14:56:49](DEVLOG/DEVLOG1.md#145649-a-theme-is-chosen-beside-the-language-and-the-pages-are-set-in-nunito-sans-bold)
- **A closed menu shows only a flag or an icon,** so its size never changes; the names stand in the opened list.
  Every theme has an icon, `auto` the one that labels the menu. All flags are drawn 8 to 5. Replaced: the name
  in the closed menu, `auto` without an icon, flags in their own ratios.
  [2026-11-30 15:04:54](DEVLOG/DEVLOG1.md#150454-the-closed-menus-show-an-icon-only-and-the-flags-have-one-size)
- **The theme is chosen in a second menu:** `auto`, which follows the browser or system, `dark`, white on `#1a1d38`,
  or `light`, the reverse. It is kept in a cookie of the browser, not on the account.
  [2026-11-30 14:56:49](DEVLOG/DEVLOG1.md#145649-a-theme-is-chosen-beside-the-language-and-the-pages-are-set-in-nunito-sans-bold)
- **Colours are written once,** as `light-dark()` pairs in `public/style.css`, and icons are masks that take the
  colour of the text.
  [2026-11-30 14:56:49](DEVLOG/DEVLOG1.md#145649-a-theme-is-chosen-beside-the-language-and-the-pages-are-set-in-nunito-sans-bold)
- **The font is Nunito Sans Bold for everything,** as a 20 kB WOFF file cut from the original, with its licence
  beside it.
  [2026-11-30 14:56:49](DEVLOG/DEVLOG1.md#145649-a-theme-is-chosen-beside-the-language-and-the-pages-are-set-in-nunito-sans-bold)
- **Assets are kept by the browser for a day,** and the address of the style sheet carries a hash of all assets.
  [2026-11-30 14:56:49](DEVLOG/DEVLOG1.md#145649-a-theme-is-chosen-beside-the-language-and-the-pages-are-set-in-nunito-sans-bold)
- **The sign-in form stands in the middle of the window across, and above the middle down:** the room above and
  below it is shared as 5 to 11. Its labels and button are at the left edge of the fields. Replaced: the form in
  the exact middle; before that, centred text on the sign-in page.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
  [2026-11-30 14:07:18](DEVLOG/DEVLOG1.md#140718-the-sign-in-form-stands-in-the-middle-of-the-window)
  [2026-11-30 14:15:21](DEVLOG/DEVLOG1.md#141521-the-sign-in-form-stands-above-the-middle-of-the-window)
- **An error stands below its form,** on every form, so that it moves nothing.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
- **A date is always written DD.MM.YYYY,** whatever the language. The day of a shift has its weekday before it, in
  the language of the page. Both forms are settings, `dateFormat` and `dayFormat`. Replaced: dates written the way
  of each language.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **Seven scripts run in the browser,** all in `public/scripts/`: `clock.js` makes the clock of the top bar
  run, on every page, and fetches the schedule again at midnight; `menus.js` closes a menu of the top bar on a
  click outside it, and opens and closes popups in a browser that cannot do so by itself; `finder.js` searches
  a list while the user types; `slots.js` picks slots and days by click and drag; `fold.js` fits a grid of
  hours to the window; `chooser.js` searches the cleaners of a seat; `fields.js` holds the buttons beside a
  field: it moves a number and makes a password. A click, a search and a menu work without them; dragging,
  folding, the search for a cleaner and the buttons beside a field do not. `.js` files count as code for
  Rules 10, 12 and 13. `scripts` in `config/app.json` lists the scripts of each page. The folder is full
  under Rule 14, which is why the two kinds of button share a script. Replaced: no script in the browser; a
  script on the landing page only; one script; two scripts; three scripts, one of which filled a form above
  the page; four scripts in `public/`, one for a page at most; six scripts; a script for the buttons of a
  number alone, `stepper.js`.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A view can hold another view,** with `{{view name}}`, so the schedule is put together from views. A second
  word tells the view what it is about: `{{view sure customer}}` sets `what` and puts the values of `customer`
  first.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **The schedule has a year as its fourth period,** with a tab at the right of the month's. A year shows its
  twelve months, each a link to that month, with how many shifts it has and how many are unassigned. The
  tabs stand in the middle above the schedule.
  [2026-12-01 16:41:29](DEVLOG/DEVLOG3.md#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year)
- **A year shows every one of its days,** 365 or 366, as a small calendar under the name of each month. A
  day is a link to that day. It is filled when it has shifts, in the colour of unassigned when one of them is
  unassigned, and today has a ring. The number of a day's shifts stands beside it only in a window of 90rem or
  wider; a narrower one has no room for it. A day never shows the shifts themselves. Rejected: the number
  under the day, which made the rows too high for the window.
  [2026-12-01 19:50:31](DEVLOG/DEVLOG3.md#195031-a-year-shows-every-one-of-its-days)
- **The schedule is a grid for each period:** a day an hour a row and a city a column, a week an hour a row and
  a day a column, a month a week a row and a day a column. A shift stands in every hour from its start to its
  end. Replaced: the snapshot, a list of the shifts of a period; a column for each customer in the grid of
  today; a shift in the hour it begins in only.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **The period shown is named in the middle, above the grid:** a day by its weekday and date, a week by its
  ISO 8601 week number, a month by its name and year. Replaced: the clock there for today.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
- **The clock stands in the top bar of every page,** to the right of the name of the program, as date and time
  without the weekday.
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
- **A customer stands in the schedule as its address,** not its name. In the grid of a day the address stands
  without its city, which the column names.
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **The city of a customer is read from its address,** by `cityPattern` in `config/app.json`: what follows the
  postal code. A customer has no field for it. The pattern also names the `rest`, what a day's grid shows.
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **A period has an address of its own:** `/day`, `/week` or `/month`, and after it a date in the period as
  year, month and day, such as `/day/2026/12/01`.
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **The schedule is half-way between the width of the other pages, 72rem, and the whole window.** Replaced: as
  wide as the other pages; before that, the whole window.
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **A grid is as high as its rows need.** Replaced: the grid of the month stretched to the height of the window.
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **The name of a day stands at the right, against the link to the next day,** so that the date stays in place;
  a week and a month are named in the middle.
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **A customer page and a cleaner page show that person's shifts as the grid of a week,** and can be browsed to
  other weeks at `/customers/<id>/week/<year>/<month>/<day>` and `/cleaners/<id>/week/<year>/<month>/<day>`. No
  shift is marked unassigned on a cleaner page. Replaced: a table of the upcoming shifts on the customer page.
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **A shift is managed in a popup on the customer page:** an upcoming shift has a button with a pencil, named
  "Muokkaa", which opens a popup with the seats of the shift first, then the form that changes the shift,
  "Tallenna" and "Peruuta", and the button that removes the shift. The seats come first so that the list of a
  chooser has room below it. A click anywhere on a shift that is one block opens the popup too. An ended shift
  shows who was assigned. After any of them, and after a shift is added, the page shows the week of that
  shift. A form that cannot be right gives the customer page again with an error. Replaced: a `details` in the
  shift's entry, labelled "Toiminnot"; a page of its own for changing a shift; a button with the text
  "Muokkaa" as wide as the shift; the form of the shift before the form that assigned a cleaner.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
- **A shift is added by clicking a slot of the week on the customer page, or by dragging over slots of one
  day.** It is added at once, with no form: a one-off shift from the hour of the first slot to the end of the
  last, needing 1 cleaner and unassigned. Replaced: a form above the page, opened by the slot; before that, a
  page for a new one-off shift and a page for a new recurrence.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **A shift is made weekly in its popup:** ticking "Toistuu viikoittain" on a one-off shift makes it the first
  shift of a recurrence on its weekday, with the following weeks made up to the horizon. Replaced: ticking it
  in the form that added a shift.
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **Recurrences stand at the left of the week on the customer page,** in the margin of the centred page, in a
  window of 110rem or wider, and below the week in a narrower one, as a table with a line for each: weekday,
  time, last day if any, and "Muokkaa" and "Poista". How many cleaners one needs is shown in its popup and on
  its shifts. Replaced: a table below the week; a tile for each recurrence; beside the week from 84rem, which
  pushed the week off the centre, and above it in a narrower window.
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **A recurrence can be changed:** its times, how many cleaners it needs and its last day, in a popup. Its
  shifts that have not begun follow; shifts after the last day are removed; when the last day is moved later
  or taken away, the missing shifts are made up to the horizon. The weekday stays, and so do the assignments.
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **An absence is added on a calendar.** The page of a new absence shows a month; a click on a day, or a drag
  over days, adds the absence at once, and the month is shown again with those days marked. Other months are
  browsed to. Replaced: two fields for dates.
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **"Tallenna" is blue where it stands beside "Peruuta",** by the class `primary`.
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **An hourglass turns in the middle of the window while a page loads:** from the click that leaves a page
  until the next page has arrived whole, and while a list is searched. It appears after a quarter of a
  second, lets clicks through, and stands still when the system asks for less motion. Its script is in
  `menus.js`, because `public/scripts/` already holds seven files (Rule 14).
  [2026-12-01 20:57:18](DEVLOG/DEVLOG3.md#205718-an-hourglass-turns-while-a-page-loads-a-menu-lies-over-the-schedule-and-unassigned-keeps-its-colour)
- **An open menu of the top bar lies over the page,** also over the head of a grid.
  [2026-12-01 20:57:18](DEVLOG/DEVLOG3.md#205718-an-hourglass-turns-while-a-page-loads-a-menu-lies-over-the-schedule-and-unassigned-keeps-its-colour)
- **A menu of the top bar closes on a click outside it,** by `public/menus.js`.
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **A popup keeps the page behind it still.** The popup of a shift, the popup of a recurrence and the question
  before removing are each a `dialog` opened as a modal one: nothing behind it can be clicked or reached with
  the keyboard. Each has a cross at its top right, which closes it as "Peruuta" or "Ei" does, and so do Escape
  and a click beside it. A button opens and closes it by `command` and `commandfor`, without a script, in
  Chrome 135, Firefox 144 and Safari 26.2 or newer; in an older browser `public/menus.js` does it. Replaced: a
  `dialog` with the attribute `popover`, which left the page behind it in use.
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
- **A cleaner is assigned only to a shift of a customer in one of the cleaner's cities.** The menu of a shift
  leaves the others out, and sending one anyway is refused with a text. No requirement says this yet; one was
  proposed. An assignment made before stays, also when the cities of the cleaner or the address change later.
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
- **A database without cities gets them at its start.** When no cleaner has a city, every cleaner of
  `seed/demo.json` found by username gets the cities the file gives; a fresh database gets them the same way.
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
- **Absences stand at the right of the week on the cleaner page,** in the margin of the centred page, in a
  window of 110rem or wider, and below the week in a narrower one. Replaced: a table above the week; beside the
  week from 84rem, which pushed the week off the centre.
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **A shift on the schedule shows its city on a line of its own,** under the address without the city, on a
  week, a month and a cleaner page. On a day the heading of the column names the city, in larger letters, and
  the shift does not. Replaced: the city as the end of the address on a week; the city on the shifts of a day
  as well.
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **Removing asks first.** A customer, a cleaner, a shift, a recurrence, an absence and a regular cleaner are
  each removed only after "Kyllä" is chosen in a question that opens as a popup; "Ei", the cross, Escape or a
  click beside it leaves everything as it was. The buttons that remove a customer and a cleaner stand on the
  page that changes them, under the form. Replaced: those two buttons on the pages of the customer and of the
  cleaner.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A shift stands in the hour it begins in,** and in no other: a row of a grid of hours holds only the
  shifts that begin in its hour, a count counts each shift once, and no shift shows twice. In a grid that
  fits its window a shift that is alone in its column is still one block from its start down over its hours.
  Replaced: a shift in every hour from its start to its end, as a stub in the later hours, which showed one
  shift several times.
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A grid of hours fits the window, and folds when it cannot.** The rows share the height the window leaves.
  When the shifts make the grid higher or wider than that, each cell shows only how many shifts begin in it,
  in the colour of unassigned when one of them is. One row is unfolded: the row of the present hour when the
  page opens, then the row that is clicked; a click on the unfolded row folds it. Its shifts show in the row
  itself, which grows; the rows below it shrink to make the room, and the rows above it stay. When the rows
  below cannot give enough, the shifts of a cell scroll inside it. A frame marks the unfolded row. `fold.js`
  decides it in the browser. Without the script the grid scrolls. Rejected: a number set in
  `config/app.json`, which cannot know the window. Replaced: a panel that lay over the rows below, which
  showed the counts of later hours as if they were of the hour unfolded; before it a row that grew and
  pressed all the other rows together; a panel above the row, which showed a shift over earlier hours.
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 16:41:29](DEVLOG/DEVLOG3.md#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year)
- **"Laajenna kaikki" under a grid of hours shows every shift,** each in the hour it begins in, and lets the
  grid scroll inside its place. It is off whenever a page opens, and no row has the frame while it is on.
  [2026-12-01 16:41:29](DEVLOG/DEVLOG3.md#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **The heading row of a grid is only as high as its text,** and the rows under it share the rest of the
  grid's height: `.grid thead th` has a set height and the cells of the rows under it have none, because
  Firefox gives the spare height of a table to the rows without one. Replaced: a set height of 1.5rem on
  every cell, under which the heading row took the spare height in Firefox.
  [2026-12-01 11:01:56](DEVLOG/DEVLOG2.md#110156-the-heading-row-of-a-grid-is-only-as-high-as-its-text-in-firefox-too)
- **A change of a page is looked at in Firefox and in Chrome,** because they lay a table out differently.
  Replaced: Chrome only.
  [2026-12-01 11:01:56](DEVLOG/DEVLOG2.md#110156-the-heading-row-of-a-grid-is-only-as-high-as-its-text-in-firefox-too)
- **The text of a block is cut at the end of the block** when it is longer than the block's hours are high;
  the grid is not folded for it. The times come first, then the address or the cleaners. Rejected: folding the
  whole grid for one long text.
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **A cleaner is chosen in a chooser:** a search field with a list that shows five cleaners at a time. The
  list opens below the field when the field is entered, is narrowed while a name is typed, and is drawn above
  the popup, fixed to the window at the place of the field, so that it covers what is under it and moves
  nothing, not the field either (Rule 32). A click on a name, or Enter, sends the choice at once, except in a
  held seat, which asks first. Without the script the list always shows, with a button to send it. Replaced:
  a dropdown menu of the browser, which opened upwards when there was more room there; a list in the flow of
  the popup, which pushed the fields below it down; a name written into the field and a button "Määrää" to
  send it.
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A shift has a seat for each cleaner it needs,** and one for each cleaner assigned beyond that. The popup
  of the shift shows every seat. A vacant seat is a chooser and assigns the cleaner chosen. A held seat shows
  its cleaner as text beside the button "Vaihda"; the button lays a chooser over the name, and a choice opens
  a question, "Vaihdetaanko", with the two names, "Vahvista" and "Peruuta". Only "Vahvista" swaps the two.
  `seatsOf` in `src/domain/roster.ts` makes the seats. When nobody is free the held seats stand as names.
  Replaced: one field for a free cleaner and a menu "Korvaa" for the cleaner to replace; a held seat that was
  itself a chooser and swapped at one click.
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **An unassigned shift on the customer page has a button that assigns:** named "Määrää siivooja", with that
  name and a person with a plus on it, as wide as the shift and at its foot. It opens the popup of the shift
  with the first vacant seat entered and its list open, so that one click leads to the names. On a block the
  click anywhere belongs to this button, and the pencil keeps its own. A block too low for the button first
  drops the need and the mark, and then shows no button: the click anywhere still assigns. Replaced: a small
  button with the picture only, before the pencil. Rejected: a second popup with the seats only, which would
  hold the same forms twice.
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 15:21:41](DEVLOG/DEVLOG3.md#152141-a-shift-fills-its-slot-with-the-pencil-at-its-top-right-and-the-assign-button-along-its-foot)
- **A shift on the customer page is as wide as its cell,** with the pencil at its top right, beside the
  times. Replaced: a strip at the right of the cell left free as a slot, for adding a second shift in the
  same hours; the pencil on a line of its own under the times.
  [2026-12-01 15:21:41](DEVLOG/DEVLOG3.md#152141-a-shift-fills-its-slot-with-the-pencil-at-its-top-right-and-the-assign-button-along-its-foot)
- **Nothing moves when something opens (Rule 32).** The list of a chooser and the shifts of an unfolded row
  lie above what is under them; a note is changed in a popup; the last day of a new recurrence has its place
  beside "Toistuu viikoittain" before the box is ticked, and only shows then. The menus of the top bar and
  the popups already lay above the page. Not so the unfolded row of a grid of hours, which grows and moves
  the rows below it, and "Laajenna kaikki": both were asked for as they are, and the rule is asked about.
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 16:41:29](DEVLOG/DEVLOG3.md#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year)
- **A number in a form has the buttons − and + beside it,** each as high and as wide as the field is high, in
  place of the arrows of the browser: how many cleaners a shift or a recurrence needs. Without the script the
  arrows of the browser stay.
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
- **A shift on the schedule shows no cleaners.** Its address is a link to the customer for the supervisor.
  The cleaners of a shift show on the customer page only. Replaced: the cleaners on the shifts of a day; an
  address without a link in the later hours of a shift, which no longer show the shift.
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A customer has regular cleaners,** listed in the right margin of the customer page, where they are added
  by a chooser and removed. Every new shift of the customer, added by hand or made by a recurrence, gets the
  regular cleaners whom nothing blocks and who work in its city, in the order they were made regular, until
  it has the cleaners it needs. Shifts that exist already are not touched. `makeShift` in
  `src/domain/roster.ts` is the one place that adds a shift. Rejected: assigning a regular cleaner who is
  blocked, which the database refuses.
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A password can be made by a button,** "Luo", beside the password field of a cleaner: 10 characters, at
  least one small letter, one capital, one digit and one sign, drawn in the browser and shown in the field as
  plain text, so that it can be handed on. The length and the characters are the settings `generatedLength`
  and `generatedSets`. A customer has no account, so the form of a customer has no such button.
  [2026-12-01 13:20:29](DEVLOG/DEVLOG2.md#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases)
- **A recurrence is listed by its weekday in the plural:** "Tiistaisin", "Tisdagar", "Tuesdays", the texts
  `weekdays`. Replaced: the weekday in the singular.
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
- **The absences of a cleaner are red on the schedule of that cleaner:** the columns of the absent days on a
  week, on the cleaner page and for the cleaner signed in, and the days on a month. `scheduleOf` reads them for
  every schedule of one cleaner. The colour is `--danger`. Replaced: marked on the calendar of absences only,
  in the colour of unassigned.
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **The customer page and the cleaner page are centred like every other page,** 72rem wide at most; the list
  beside the week takes the margin and moves nothing. Replaced: pages as wide as the schedule.
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **A grid of hours always shows 08:00 to 18:00** (Requirement 47), `scheduleFirstHour` and `scheduleLastHour`:
  ten rows, the last of 17:00, on a day and a week of the schedule, a customer page and a cleaner page, also
  without shifts. An hour outside them shows only when a shift lies there, so that no shift is hidden. Replaced:
  a week from its first beginning to its last end; a week from 06:00 with a row of 18:00, and a day with the
  hours of its shifts only.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **A cleaner has the cities they work in:** none, one or several, ticked among the cities of the customers when
  the cleaner is added or changed, shown in the list and on the cleaner page, and kept in the table
  `cleaner_city`. The demo data gives each cleaner the cities of the customers they are assigned to, one to
  six. Replaced: one city for each cleaner, typed into a field and kept in the table `cleaner_home`; cities
  that did not limit who can be assigned.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
  [2026-12-01 09:25:27](DEVLOG/DEVLOG2.md#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week)
- **The lists of customers and cleaners can be narrowed to a city,** by a menu beside the search with "Kaikki"
  first. A customer's city is read from the address; a cleaner stays when the city is one of theirs.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 01:03:58](DEVLOG/DEVLOG2.md#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities)
- **The kind of a shift is a stripe of colour at its left on the customer page:** `--accent` for a recurring
  shift, `--oneoff` for a one-off shift. The background keeps telling unassigned, ongoing and ended.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **A person's page is headed by what the person is,** as "Asiakas: Kari Leinonen" and "Siivooja: Aada Laine".
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **A note is one text for each customer and each cleaner,** of at most `maxNotesLength` characters, seen and
  saved by the supervisor on that person's page. Without a note the page has the button "Lisää muistiinpano",
  which opens a popup with the field, "Tallenna" and "Peruuta"; a saved note stands as text under
  "Muistiinpano", with the button "Muokkaa muistiinpanoa". Notes are kept in tables of their own, so that a
  database made before them needs no change, and the demo data holds none. Replaced: a field that always
  showed; a field that opened in its place and pushed the week down.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
  [2026-12-01 12:00:57](DEVLOG/DEVLOG2.md#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens)
- **Customer since is the day a customer is added.** The form of a new customer does not ask it; the form that
  changes a customer still does.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **Scrollbars are drawn by the pages:** shown without hovering wherever something scrolls, and 2rem wide,
  about twice the usual, with `::-webkit-scrollbar`. Firefox keeps its own.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **The lists of customers and cleaners are searched while typing and sorted by their column headings.** The
  field and the headings send `search`, `sort` and `order` in the address; `public/finder.js` fetches the page
  150 milliseconds after the last key and puts its list in place. A heading sorts in rising order and, chosen
  again, in falling order; until one is chosen the list keeps the order of its statement. The columns searched
  and shown are `searches` and `sorts` in `config/app.json`. The program searches and sorts, not the database
  and not the script, so that Å, Ä and Ö are told apart and put in order as the page's language has it.
  Replaced: a form with a menu to sort by and a button; the first of `sorts` as the order when none is chosen.
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **The overview has a column for the address,** since the schedule shows a customer by it.
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **A day of the month shows at most `scheduleDayFits` shifts one by one,** 3 now; above that it shows how many
  there are and how many are unassigned.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **The top bar has the name of the program in the middle as a label with the clock beside it, and the
  account and the two menus on the right,** with a padding of up to 5rem at both ends. In a window narrower
  than 112rem the name and the clock have a row of their own. Replaced: the navigation at its left; 7.5rem;
  3rem and 100rem.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
  [2026-12-01 16:41:29](DEVLOG/DEVLOG3.md#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year)
- **The navigation is in a side panel at the left of every page of a signed-in user,** from the top of the
  window to its foot, its items one under the other. In a window narrower than 56rem it is a row under the
  top bar. The item of the page shown has a frame, as the unfolded row has.
  [2026-12-01 16:41:29](DEVLOG/DEVLOG3.md#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year)
- **The navigation marks where the user is,** each item a link that Tab reaches: the item of the page itself
  carries `aria-current="page"`, the item above a page further in `aria-current="true"`; so do the tabs of the
  schedule and the choice of the present period. `places` in `config/app.json` says which item each page
  belongs to.
  [2026-12-03 16:21:57](DEVLOG/DEVLOG4.md#162157-tab-reaches-the-item-of-the-navigation-that-marks-where-the-user-is)
  Replaced: the item of the page itself is marked and not a link.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **Four style sheets:** `style.css` for every page, `bar.css` for the top bar, `grid.css` for the schedule and
  `planner.css` for the customer page and the cleaner page, to keep each within Rule 13. `sheets` in
  `config/app.json` lists the sheets of each page. Replaced: two style sheets; three; one sheet for a page at
  most.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-12-01 10:23:00](DEVLOG/DEVLOG2.md#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list)
- **The demo customers are homes** in Helsinki, Espoo, Vantaa, Kauniainen, Nurmijärvi, Kerava, Tuusula and
  Järvenpää, 120 of them. Replaced: 40 business customers.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **Fabricated people are plainly not real:** common names put together at random, e-mail addresses at
  `example.com`, telephone numbers that begin with `00`, and streets with invented names.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **No page scrolls.** The top bar stays in place; the part below it scrolls by itself, and a long list or a
  grid scrolls inside its own part, under headings that stay. Replaced: wide tables that scroll sideways on a
  narrow screen.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **Assets are settings.** `assets` in `config/app.json` lists the files of `public/` and their addresses; no route
  names them. `.svg` files count as code for Rules 10, 12 and 13.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
- **A session lasts 20 hours, and a popup warns one minute before it ends:** `sessionSeconds` is 72000 and
  `sessionWarningSeconds` 60 in `config/app.json`. The popup only warns, and its text names no number.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **The seconds of the clock are essential** (WCAG 2.2.2): the clock runs every second and cannot be paused.
  The reload of the schedule at midnight waits while a popup is open or a field has been changed.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **A refused form says which fields are wrong.** A function of `parse.ts` gives the fields or a `Fault`; the
  forms of a customer and of a cleaner mark each wrong field and tie the text `error.field` to it. A failed
  sign-in keeps its general text, so as not to tell whether a username exists.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **An end that is not after its start has a text of its own,** `error.order`; the browser refuses it at the
  field before the form is sent, and the server refuses it as well.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **A text for a screen reader alone has the class `unseen`.** It says what a colour or a shortening tells
  the eye: the state and kind of a block, the shifts of a day of the year, a weekday, an absence.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **What a colour tells has a second mark for the eye:** a dashed stripe for a one-off shift, a frame for
  today and for an ongoing shift, a hatching for an absence. An ended shift has none yet.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **Escape gives up what was begun:** a drag over slots, and the list of a chooser before its popup.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **Every popup has a name,** by `aria-labelledby` to its heading or question; every page starts with a skip
  link; a required field has a star, explained by a line above its form.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **A script speaks through the status element,** the `p` of the class `said`: that a page is loading, and
  how many rows a search leaves.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **A target is at least 1.5rem each way or stands apart** (WCAG 2.5.8): the pencil, the button of a count
  and a day of the year. The year therefore scrolls in its frame in a window 900 px high.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **The warning of a session is in `clock.js` and the check of the times in `fields.js`,** as
  `public/scripts/` holds seven files already (Rule 14).
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **The warning of a session gets no button that makes the session longer.**
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
- **An ended shift gets no mark beyond its paler fill.**
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
- **"Laajenna kaikki" is enough for a low block that cuts its text** (WCAG 1.4.12).
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
- **The year may scroll inside its frame** in a window too low for twelve months.
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
- **What is unassigned in a schedule has a dashed frame in `--danger` beside its fill:** a block, the count
  of a folded cell, a day of a year, a number of unassigned shifts and the item of the legend. The frame is
  an `outline`, and the frame of an ongoing shift a `box-shadow`, so that one block can show both.
  [2026-12-03 13:52:51](DEVLOG/DEVLOG4.md#135251-what-is-unassigned-in-a-schedule-has-a-dashed-red-frame)
- **In the dark theme the fills of unassigned and of ended are colours of their own,** `#806453` and
  `#67697b`, as `--open-fill` and `--ended-fill`: as dark as a contrast of 3 with the page allows (WCAG
  1.4.11), which leaves white text 5.4 on them, so a link on them is white there. In the column of today
  they have 2.6, which was accepted. The light theme keeps its pale mixes. Replaced: `#906f57` and
  `#737586`, with 3 or more against the column of today and white text 4.6.
  [2026-12-03 14:02:54](DEVLOG/DEVLOG4.md#140254-in-the-dark-theme-the-fills-of-unassigned-and-of-ended-stand-out-from-the-page)
  [2026-12-03 14:11:53](DEVLOG/DEVLOG4.md#141153-the-dark-fills-of-unassigned-and-of-ended-are-as-dark-as-the-page-allows)
- **Every table has a name for screen readers:** a grid by `aria-labelledby` to the period above it, a month
  of the year and a list by an `aria-label` with the text of its heading.
  [2026-12-03 14:29:48](DEVLOG/DEVLOG4.md#142948-a-screen-reader-hears-the-name-of-every-table-and-the-label-of-a-field-without-star-or-button)
- **A field is named by its label alone.** The star of a required field has an empty text for screen
  readers, and a field whose label holds a button has an `aria-label` with the text of the label.
  [2026-12-03 14:29:48](DEVLOG/DEVLOG4.md#142948-a-screen-reader-hears-the-name-of-every-table-and-the-label-of-a-field-without-star-or-button)
- **A control that shows no words has a tooltip:** a `title` with the text of its `aria-label`. The two icons
  beside the menus of the top bar are pictures with a name, not hidden from screen readers.
  [2026-12-03 14:44:37](DEVLOG/DEVLOG4.md#144437-a-control-without-words-has-a-tooltip-and-the-icons-beside-the-menus-have-names)
- **The guest is the account without a password:** `password_hash` is empty, and a constraint keeps the
  account of a cleaner from being so. The program makes it at its start from `guestUsername` of
  `config/app.json`; it is in no migration and not in the seed.
  [2026-12-03 15:57:01](DEVLOG/DEVLOG4.md#155701-a-guest-signs-in-without-a-password-and-changes-nothing-and-a-failed-sign-in-is-told-in-red)
- **A route is `viewer` or `supervisor`:** a page of the supervisor is opened by the supervisor and the guest,
  a change by the supervisor alone. The guest is shown the buttons and forms, and is refused when one is sent.
  [2026-12-03 15:57:01](DEVLOG/DEVLOG4.md#155701-a-guest-signs-in-without-a-password-and-changes-nothing-and-a-failed-sign-in-is-told-in-red)
- **The language of the guest is kept in the browser,** not on the account.
  [2026-12-03 15:57:01](DEVLOG/DEVLOG4.md#155701-a-guest-signs-in-without-a-password-and-changes-nothing-and-a-failed-sign-in-is-told-in-red)
- **The sign-in form marks no field as required:** an empty form is answered like a wrong password, with a
  red text under the button.
  [2026-12-03 15:57:01](DEVLOG/DEVLOG4.md#155701-a-guest-signs-in-without-a-password-and-changes-nothing-and-a-failed-sign-in-is-told-in-red)
- **The guest is live on the public server.**
  [2026-12-03 16:44:42](DEVLOG/DEVLOG4.md#164442-the-first-setup-on-the-server-fits-a-raspberry-pi-whose-postgresql-serves-other-programs)
- **The repository is public,** so that the server clones it without a key; its history was searched for
  secrets first.
  [2026-12-03 16:44:42](DEVLOG/DEVLOG4.md#164442-the-first-setup-on-the-server-fits-a-raspberry-pi-whose-postgresql-serves-other-programs)
- **On a server where PostgreSQL serves other programs, its settings are left as they are,** and the program
  connects over the socket.
  [2026-12-03 16:44:42](DEVLOG/DEVLOG4.md#164442-the-first-setup-on-the-server-fits-a-raspberry-pi-whose-postgresql-serves-other-programs)
- **The lists of customers and cleaners show a page at a time:** 50 rows until 10 or 100 is chosen, in
  `pageSizes` and `pageSize` of `config/app.json`.
  [2026-12-03 17:20:44](DEVLOG/DEVLOG4.md#172044-the-lists-of-customers-and-cleaners-are-shown-a-page-at-a-time)
- **A list is searched, narrowed and sorted whole, and only then cut into pages,** in Node.js; the database still
  returns every row.
  [2026-12-03 17:20:44](DEVLOG/DEVLOG4.md#172044-the-lists-of-customers-and-cleaners-are-shown-a-page-at-a-time)
- **The pager tells the page and how many there are, and is left out when one page holds every row;** a page past
  the last shows the last, and a new search, city, number of rows or sort starts at page 1.
  [2026-12-03 17:20:44](DEVLOG/DEVLOG4.md#172044-the-lists-of-customers-and-cleaners-are-shown-a-page-at-a-time)
- **The count a search announces is of every row found,** not of the page shown.
  [2026-12-03 17:20:44](DEVLOG/DEVLOG4.md#172044-the-lists-of-customers-and-cleaners-are-shown-a-page-at-a-time)
- **A query asks the view `blocked` for one shift and one cleaner at a time,** with fixed values or through
  `LEFT JOIN LATERAL`, never joined whole.
  [2026-12-03 18:40:45](DEVLOG/DEVLOG4.md#184045-a-customer-page-asks-the-view-blocked-about-its-own-shifts-only)
- **On a server whose disk is slow, the database is filled on another computer and loaded with `psql`,**
  followed by `ANALYZE`.
  [2026-12-03 18:40:45](DEVLOG/DEVLOG4.md#184045-a-customer-page-asks-the-view-blocked-about-its-own-shifts-only)

## Tests

- **Tests use the program as a browser would:** each starts it in a schema of its own in the database of the
  tests, with a stopped clock, requests pages, follows links and sends forms, and removes the schema
  afterwards. Replaced: a database in memory.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
  [2026-12-01 14:45:01](DEVLOG/DEVLOG2.md#144501-the-program-runs-on-postgresql)
- **A test's number is in its name,** with three digits, and follows the order of the test files in the `test`
  command of `package.json`. Replaced: the order of the names of the files.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **What only a drawn page shows is tested in a headless Chrome,** over its DevTools protocol, with the
  `WebSocket` of Node.js and no new package. A browser test asks the page through a probe of
  `tests/support/probes.js`. [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
- **mutator runs one mutant at a time,** with `--max-workers 1`: more at once fill the connections of
  PostgreSQL, and mutants are then reported as caught that are not. [2026-12-02 00:15:51](DEVLOG/DEVLOG3.md#001551-mutator-runs-one-mutant-at-a-time)
- **An accessibility test names its success criterion,** as "WCAG 2.4.2", and beside it the requirement that
  covers the same thing, where there is one. Rule 25 is read to allow a test of a criterion alone, as
  `TESTS.md` has a category for such tests and they were asked for.
  [2026-12-02 01:30:43](DEVLOG/DEVLOG3.md#013043-accessibility-is-tested)
  [2026-12-03 13:36:10](DEVLOG/DEVLOG4.md#133610-tests-cite-requirements-only-and-no-test-is-set-aside)
- **No test is set aside as a known failure.** A test passes or it fails the run. Replaced: a test of a
  known fault is marked todo, and a run reports its failure without failing.
  [2026-12-02 01:30:43](DEVLOG/DEVLOG3.md#013043-accessibility-is-tested)
  [2026-12-03 13:36:10](DEVLOG/DEVLOG4.md#133610-tests-cite-requirements-only-and-no-test-is-set-aside)
- **A test of a success criterion checks no more than the criterion asks.** Test 343 fails only on a control
  whose middle and corners all lie under filled content, as 2.4.11 says "entirely hidden".
  [2026-12-02 01:30:43](DEVLOG/DEVLOG3.md#013043-accessibility-is-tested)
- **A test names what it proves:** a requirement as "Req. 54", a rule as "Rule 33". Replaced: a draft as
  "Draft 125".
  [2026-12-02 00:14:10](DEVLOG/DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations)
  [2026-12-03 13:36:10](DEVLOG/DEVLOG4.md#133610-tests-cite-requirements-only-and-no-test-is-set-aside)
- **A test of cut text measures the text itself, with "Laajenna kaikki" ticked.** `clipped` in `audit.js`
  compares the boxes of the text with the box that cuts, and Test 349 ticks the box first: a low block cuts
  its text until then.
  [2026-12-03 10:47:39](DEVLOG/DEVLOG4.md#104739-what-the-accessibility-audit-found-is-mended)
- **Every command to the browser has a limit, 30 seconds, and every test one of two minutes,** so that a test
  that stalls fails with a name instead of holding up the run.
  [2026-12-03 17:51:21](DEVLOG/DEVLOG4.md#175121-no-test-waits-forever-for-the-browser)
- **What is done after the tests has limits too:** Chrome is killed after 30 seconds, the server of a test drops
  its connections, and `--test-force-exit` ends each file.
  [2026-12-03 19:14:25](DEVLOG/DEVLOG4.md#191425-every-test-file-ends-after-its-last-test)

## Documents

- **The local setup of `README.md` gives exact steps for Windows in PowerShell,** with PostgreSQL 17 unpacked into
  a folder `postgresql` beside the project's folder, on port 5433, as `config/app.json` expects; it is started
  with `pg_ctl -t 600`, as the recovery after a crash can take minutes.
  [2026-12-04 10:11:18](DEVLOG/DEVLOG5.md#101118-the-local-setup-of-readmemd-gives-every-step-to-start-the-database-and-the-program)
- **Accessibility has one document, `.github/ACCESSIBILITY.md`,** the checklist.
  [2026-12-03 13:40:31](DEVLOG/DEVLOG4.md#134031-four-sections-of-the-log-are-rewritten-and-the-checklist-is-the-one-document-of-accessibility)
- **A day of the log that takes up over 1000 lines is split at a section** (Rule 22 as amended): the sections
  that fit stay, the rest go on in the next part under the same day, and both parts list the day. Replaced: a
  day never split. [2026-12-02 01:02:40](DEVLOG/DEVLOG3.md#010240-a-day-of-over-1000-lines-is-split-between-two-parts-of-the-log)
- **The first chapter of `MAINTAINER.md` is putting a new version on the server.**
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **The items of the checklist that cannot apply, and 3.1.1, are ticked without a review by a person,** each
  that cannot apply with "Does not apply:" and why.
  [2026-12-03 11:34:56](DEVLOG/DEVLOG4.md#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked)
- **Four sections of the log were rewritten on 2026-12-03,** to take out what they said of a file that is not
  part of the repository. The rule that an earlier section of the log is never rewritten stands.
  [2026-12-03 13:40:31](DEVLOG/DEVLOG4.md#134031-four-sections-of-the-log-are-rewritten-and-the-checklist-is-the-one-document-of-accessibility)
