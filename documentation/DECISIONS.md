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

- **Data, by Rule 31,** are the texts a user reads, HTML, SQL, settings, limits, headers and demo data. Paths of
  routes, names of form fields, of SQL statements and of views, HTTP status numbers and regular expressions are code.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **Rule compliance is tested,** as Rule 5 allows, although Rule 25 does not name it.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **No test for a tool's score.** What no requirement covers is not tested to please crapper or mutator (Rule 25).
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)

## Requirements, and how they are read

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

## Code and files

- **TypeScript on Node.js with no runtime dependencies,** and SQLite through `node:sqlite`. Pages are built on the
  server. [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **The lockfile is written by hand** for three packages that only check types; `npm ci` installs them and
  `npm install` is never used.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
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
- **Only fabricated data.** The demo data is in `seed/demo.json`, dated in days from the day the database is filled.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **The seed file is not in the repository.** `seed/` is left out by Git, because the file holds passwords in plain
  text; it is copied by hand to where the program runs.
  [2026-11-30 14:30:38](DEVLOG/DEVLOG1.md#143038-the-seed-file-is-kept-out-of-the-repository)

- **Languages are shown as flags in one dropdown menu,** a `details` element without script. The flags are SVG
  pictures in `public/flags/`, because Windows shows emoji flags as letters.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
- **The sign-in form stands in the middle of the window across, and above the middle down:** the room above and
  below it is shared as 5 to 11. Its labels and button are at the left edge of the fields. Replaced: the form in
  the exact middle; before that, centred text on the sign-in page.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
  [2026-11-30 14:07:18](DEVLOG/DEVLOG1.md#140718-the-sign-in-form-stands-in-the-middle-of-the-window)
  [2026-11-30 14:15:21](DEVLOG/DEVLOG1.md#141521-the-sign-in-form-stands-above-the-middle-of-the-window)
- **An error stands below its form,** on every form, so that it moves nothing.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)
- **Assets are settings.** `assets` in `config/app.json` lists the files of `public/` and their addresses; no route
  names them. `.svg` files count as code for Rules 10, 12 and 13.
  [2026-11-30 13:58:49](DEVLOG/DEVLOG1.md#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms)

## Tests

- **Tests use the program as a browser would:** each starts it with a database in memory and a stopped clock, and
  requests pages, follows links and sends forms.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **A test's number is in its name,** and follows the order in which the test files run, which is that of their names.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)

## Documents

- **The first chapter of `MAINTAINER.md` is putting a new version on the server.**
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
