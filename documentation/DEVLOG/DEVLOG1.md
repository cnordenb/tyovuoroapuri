# Development log, part 1

Part 1 of the development log. The decisions made in the log are listed in [DECISIONS.md](../DECISIONS.md).

- [2026-11-30](#2026-11-30)

## 2026-11-30

### 13:40:08: the first version of the demo runs and is tested

#### What changed

- **Why.** The repository was a fresh copy of the template, with requirements 0 to 31 written and no code. A demo
  prototype of a work shift management system for a cleaning firm of about 100 cleaners was wanted, self-hosted on a
  Raspberry Pi with Debian and Node.js 22.23.0, with fabricated data only.
- **The project was set up.** The placeholders of the template were filled in: the project's name Työvuoroapuri, the
  owner and name of the repository, the chief developer as named in `LICENSE`, the language TypeScript, the test
  command `npm test`. `{{SECURITY_CONTACT}}` in `.github/SECURITY.md` was left, because it is not known.
  `code_pattern` in `.github/scripts/check-rules.sh` now also covers `.ts`, `.sql`, `.html` and `.css` files.
- **What was settled before the work.** Supervisor and cleaners sign in with a username and a password. A cleaner sees
  only their own shifts. A customer has many shifts, one-off ones and weekly recurring ones. A shift may need several
  cleaners. A cleaner is not assigned to two overlapping shifts, nor during an absence. Absences are ranges of dates,
  entered by the supervisor. The overview shows each customer's next upcoming shift. The language is chosen between
  Finnish, Swedish and English and saved on the account. The address is `nordenbrink.fi/työvuoroapuri`, and
  `/tyovuoroapuri` redirects to it; nginx stands behind the existing tunnel.
- **The program.** One web server in TypeScript, run directly by Node.js, with no runtime dependencies: `node:http`,
  `node:sqlite`, `node:crypto`. Pages are built on the server; there is no script in the browser. `src/app.ts` answers
  a request, `src/routes.ts` lists the 31 routes, `src/handlers/` holds one handler per route, `src/domain/` the
  assigning, the recurrences, the dates, the parsing of forms, the passwords and the seed.
- **The database.** `sql/schema.sql` holds nine tables, the views `staffing` and `blocked`, and three triggers: one
  refuses an assignment of a blocked cleaner, one removes a cleaner's assignments on the days of a new absence, one
  removes the assignments that a moved shift blocks. A recurrence makes its dated shifts `horizonWeeks` (8) ahead, on
  every request, each date once.
- **Accounts.** Passwords are stored as salted scrypt hashes. A session is a random value in a cookie marked
  `HttpOnly`, `Secure` and `SameSite=Lax`, stored as its SHA-256. Every form of a signed-in account carries a value
  of its session. A username is refused after 5 wrong passwords in 15 minutes. The server listens on `127.0.0.1`
  only, and sends a content security policy with every page.
- **The address.** The first part of the address is decoded and normalised. `/tyovuoroapuri`, or `/työvuoroapuri`
  spelled another way, answers 308 to `/ty%C3%B6vuoroapuri`, keeping the rest of the address and the query.
- **The demo data.** `seed/demo.json` holds 1 supervisor, 100 cleaners, 40 customers and 86 recurrences, all
  fabricated, with dates counted in days from the day the database is filled.
- **Packages.** `package-lock.json` was written by hand for `typescript` 5.9.3, `@types/node` 22.20.7 and
  `undici-types` 6.21.0, with the addresses and hashes that `npm view` gave. `npm ci` accepted it. `npm install` was
  not used.
- **Tests.** 41, up from 0. Tests 1 to 38 each check one requirement through the running program, as a browser would.
  Tests 39 to 41 check Rules 10, 11 and 31 in the code. Their numbers follow the order in which the files run.
- **Checked.** All 41 tests passed, `npm run check` found no type error, and `bash .github/scripts/check-rules.sh`
  passed. crapper gave no function a score over 10 (highest 8.7). dryer found no duplicate at 0.8. mutator changed
  the code in 180 places; the tests failed for 117 of them, which shows that they fail when the code is broken.
  Test 21 was added after mutator showed that no test noticed a recurrence that made each date twice. The program
  was also started with the demo data and asked by hand with `curl`: the alias answered 308, a signed-out request
  303 to the sign-in page, a form without its session value 403, an unknown customer 404; the overview listed 40
  customers; the language changed to Swedish.
- **Documents.** `TESTS.md`: Tests 1 to 41. `MAINTAINER.md`: written anew, with putting a new version on the server as
  its first chapter. `TERMINOLOGY.md`: customer, account, landing page, upcoming, assigned, overview, one-off shift,
  recurrence, absence, blocked, horizon, locale, view, route, handler, seed, fixture. `AGENTS.md` and `README.md`: the
  stack and how to run. `.github/workflows/checks.yml`: `npm ci`, the type check and `npm test`. `DECISIONS.md`.

#### How the rules were read

- **Rule 31.** Data are the texts a user reads, HTML, SQL, settings, limits, headers and demo data; each has a folder
  of its own outside `src/`. The names the code is made of stay in the code: the paths of routes, the names of form
  fields, of SQL statements and of views, HTTP status numbers, and regular expressions. Test 41 fails on a string in
  a `.ts` file that holds two words or a letter outside ASCII.
- **Rules 5 and 25.** Rule 5 allows a test for rule compliance; Rule 25 names only requirements and regressions.
  Rule 5 was followed for Tests 39 to 41, which check rules that `check-rules.sh` cannot. See question 5.
- **Rule 25 and the tools.** No test was written only to raise a score of crapper or mutator. What no requirement
  covers is not tested: the redirect of the alias, the limit on wrong passwords, the session value of forms, and the
  refusal of a form with wrong values.
- **Rule 14.** The main folder holds 8 files, so `tsconfig.json` is in `config/`.

#### Assumptions

- **The word "cleaner".** The plan of the work said "worker". `REQUIREMENTS.md` and `TERMINOLOGY.md` say "cleaner",
  and they were followed.
- **An assignment is for one dated shift.** Assigning a cleaner to a shift made by a recurrence does not assign the
  following weeks.
- **"Upcoming" means not yet ended.** A shift that has started is still shown until its end time.
- **A customer with no upcoming shift** counts as unassigned in the overview, below the unassigned customers that
  have one.
- **Removing removes for good.** Removing a customer removes its shifts, past ones too; removing a cleaner removes
  their account, absences and assignments; removing a recurrence removes its shifts.
- **A new absence frees shifts.** The cleaner's assignments on those days are removed, and the shifts show as
  unassigned.
- **Times** are those of Europe/Helsinki. A shift ends on the day it starts.
- **Accounts.** A cleaner's account is made with the cleaner by the supervisor. Nobody registers themselves, and no
  password is reset by email. The supervisor's account comes from the seed.

#### Not done

- The program was not run on Node.js 22; the computer it was written on has Node.js 26.13.0. The server has 22.23.0.
- Nothing was put on the server. The steps in `MAINTAINER.md`, with the systemd unit and the nginx lines, were
  written but not tried.
- The pages were not opened in a browser; they were only requested with `curl` and by the tests.
- No item of `.github/ACCESSIBILITY.md` was verified by a human, and there is no accessibility test.
- 63 of mutator's 180 changes were not noticed by a test. They are in what no requirement covers (the checks of
  form values, the limit on wrong passwords, the redirect targets after a form) and in changes that make no
  difference, such as `??` to `||`.
- The Node.js version of GitHub's runner is not set by `.github/workflows/checks.yml`; see question 10.
- `{{SECURITY_CONTACT}}` is not filled in.
- Nothing was committed (Rule 0).

#### Questions

1. **The alias has no requirement.** `/tyovuoroapuri` redirects to `/työvuoroapuri`, but no requirement says so,
   so no test checks it. Proposal: add "The address /tyovuoroapuri will redirect to /työvuoroapuri." as
   requirement 32, after which a test is written.
2. **Security has no requirements.** The limit on wrong passwords, the session value of forms and the refusal of
   wrong form values are untested for the same reason. Should requirements be added for them? Proposal: yes, one
   for each, such as "A form sent without the value of its session will be refused."
3. **Taking a cleaner off a shift.** Requirement 6 speaks of assigning and reassigning. A cleaner can be replaced by
   another, but not taken off a shift without a replacement. Should that be offered? Proposal: yes, with a
   requirement.
4. **A customer with no upcoming shift.** It is shown as unassigned, below the other unassigned customers. Is that
   right, or should it be listed last, or with a status of its own?
5. **Rules 5 and 25.** Rule 5 allows tests for rule compliance, Rule 25 does not name them. Proposal: add rule
   compliance to Rule 25, since Tests 39 to 41 are the only check of Rules 10, 11 and 31.
6. **Rule 31.** Is the reading above right: paths of routes, names of form fields and of SQL statements, HTTP status
   numbers and regular expressions are code, not data?
7. **Demo passwords.** `seed/demo.json` holds the passwords of the demo accounts in plain text. If the repository is
   public and the demo is reachable from the internet, anyone can sign in as the supervisor. Proposal: change the
   supervisor's password in the file on the server before the first start, as `MAINTAINER.md` says, or keep the
   repository private.
8. **Removing.** Should removing a customer or a cleaner keep the past shifts? Proposal: not in the demo.
9. **Assigning a recurrence.** Should assigning offer "this shift and all following"? Proposal: not in the demo.
10. **Node.js on GitHub.** The workflow uses whatever Node.js the runner has. Proposal: add `actions/setup-node`
    with version 22, the version of the server.
11. **The security contact.** Which address goes into `.github/SECURITY.md`?
12. **Requirement 5** says "is able to" and so lacks "will" (Rule 28). It was implemented as if it said "will be
    able to".

### 13:58:49: the language is chosen by flag in one menu, and errors stand below forms

#### What changed

- **Why.** Four changes of the pages were wanted: the sign-in page centred; an error shown below the fields and the
  button, where it moves nothing; the choice of language as one dropdown menu instead of three buttons; and the
  languages shown as flags, not as text.
- **The sign-in page.** `views/signin.html` is centred: its heading, labels, fields and button.
- **Errors.** In `views/signin.html` and the five views of `views/forms/`, the error now comes after the form. Before,
  it stood between the heading and the form, and pushed the form down when it appeared.
- **The menu of languages.** `views/layout.html` holds one `details` element: closed, it shows the flag of the
  language in use; opened, it lists the three flags, each a button of the same form as before. It needs no script.
- **Flags are pictures, not emoji.** `public/flags/fi.svg`, `sv.svg` and `en.svg` were drawn. Emoji flags were
  considered and not used: Windows has no pictures for them, so Chrome and Edge there show the letters "FI", "SE"
  and "GB". The name of each language is kept as the picture's `alt` text, for screen readers.
- **Assets.** `assets` in `config/app.json` lists each file of `public/` with its address, and `assetTypes` the
  content type of each ending; they replace `stylesheet` and `stylesheetType`. `respond` in `src/app.ts` answers a
  GET of such an address before it looks at the routes, so the route `/style.css` and its handler were removed. The
  content security policy now allows pictures from the program itself.
- **Rules.** `.svg` files count as code for Rules 10, 12 and 13: `check-rules.sh` and Test 39 now read them.
- **Tests.** 41, as before; none was added or changed. Test 5 still finds the three choices on every page.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. A second copy of the program was started on
  port 8318 with a database of its own, and Chrome took pictures of three pages: the sign-in page, the same after a
  wrong password with the menu open, and the form of a new customer after an empty name. The form stood in the same
  place with and without the error, and the three flags showed. The style sheet and a flag answered 200 with their
  content types; a POST to the style sheet answered 404. crapper's highest score is 8.7, and dryer found nothing.
- **Documents.** `MAINTAINER.md`: assets in the table of files, in the settings and in how a request is answered, and
  the flag in the steps of a new language. `TERMINOLOGY.md`: asset, flag. `DECISIONS.md`.

#### Not done

- No test checks the centring, the place of the error, the menu or the flags: no requirement covers them (Rule 25).
- mutator found 65 unnoticed changes of 182, two more than before: both are in the answering of assets, which no
  test requests.
- The pages were looked at in Chrome on Windows only, in the dark colours, at one window size.
- A copy of the program that was already running on port 8317 was left alone; it shows the pages as they were
  until it is restarted.

#### Questions

1. **Requirements for these four changes.** Should they be added to `REQUIREMENTS.md`, so that tests can be
   written? Proposal: "The sign-in page will be centred.", "An error message of a form will be shown below the form.",
   "The choice of language will be one dropdown menu.", "A language will be shown as a flag."
2. **Errors of the other forms.** The error was moved below the form on every form, not only on the sign-in page.
   Is that wanted?
3. **The current language in the menu.** The opened menu lists all three flags, the one in use with a frame.
   Should the one in use be left out of the list?

### 14:07:18: the sign-in form stands in the middle of the window

#### What changed

- **Why.** This corrects the point "The sign-in page" of 13:58:49, in
  [the language is chosen by flag in one menu, and errors stand below forms](#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms).
  "Centred" was read there as centred text: the labels, the typed text and the button stood in the middle of the
  fields, and the form at the top of the page. A picture of what was wanted, `temp/reference.png`, showed another
  thing: the form as a whole in the middle of the window, across and down, with its labels and its button at the
  left edge of the fields and only the heading centred.
- **The sign-in page.** `public/style.css` only: on the page that holds `.signin`, `body` is a grid of three rows
  whose middle row holds the form, so the form stands in the middle of the window, and never under the header in a
  low window. The labels, the typed text and the button are at the left again.
- **The error of the sign-in page** is placed just below the form without taking room there, so the form stays in
  the middle, in the same place, when the error appears.
- **Tests.** 41, as before; none was added or changed.
- **Checked.** All 41 tests passed, and `check-rules.sh` passed. A second copy of the program on port 8318 was looked
  at in Chrome: at 1909 by 928 the page matched `temp/reference.png`, and the form stood in the same place with and
  without the error. At a width of 300 the form and the menu of languages fitted the window; they did not before a
  first attempt was mended, which had let the form be wider than a narrow window.
- **Documents.** `DECISIONS.md`.

#### Not done

- No test checks the place of the form: no requirement covers it (Rule 25).
- The page was looked at in Chrome on Windows only. It uses `:has()` of CSS, which browsers older than the end of
  2023 lack; there the form stands at the top of the page, centred across.
- The program reads its style sheet when it starts, so a copy that is running shows the change after a restart.

### 14:15:21: the sign-in form stands above the middle of the window

#### What changed

- **Why.** The form in the exact middle of the window stood lower than wanted. A new `temp/reference.png` showed it
  slightly higher.
- **The sign-in page.** In `public/style.css`, the rows above and below the form share the free height as 5 to 11
  instead of evenly. Measured from `temp/reference.png`, the room above the form is 0.31 of the free height, and
  5 to 11 gives 0.3125.
- **Tests.** 41, as before; none was added or changed.
- **Checked.** All 41 tests passed, and `check-rules.sh` passed. A second copy of the program on port 8318 was looked
  at in Chrome at the size of the reference, 2187 by 1063 at a scale of 1.75: the heading, the fields and the button
  stood within 2 pixels of those of `temp/reference.png`. At a width of 300 the form still fitted, below the header.
- **Documents.** `DECISIONS.md`.

#### Not done

- No test checks the place of the form: no requirement covers it (Rule 25).
- A copy of the program that is running shows the change after a restart.

### 14:30:38: the seed file is kept out of the repository

#### What changed

- **Why.** `seed/demo.json` holds the passwords of the demo accounts in plain text. It was decided that the file is
  not to be public.
- **Answers.** Of the questions of 13:40:08, in
  [the first version of the demo runs and is tested](#134008-the-first-version-of-the-demo-runs-and-is-tested): the
  seed file is left out of the repository (7).
- **Git.** `seed/` was added to `.gitignore`. The file had never been committed.
- **Documents.** `README.md`: Usage says that the seed file is not in the repository, that the program does not
  start without it, and how to make one from `tests/support/fixture.json`. `MAINTAINER.md`: step 2 of setting the
  server up is now copying the seed file there with `scp`, and the table of files says that Git leaves it out.
  `DECISIONS.md`.
- **Tests.** 41, as before; none was added or changed. They read `tests/support/fixture.json`, not the seed file.
- **Checked.** `git check-ignore` named `seed/demo.json` as left out, and `git status` no longer listed `seed/`. All
  41 tests passed, and `check-rules.sh` passed.

#### Not done

- The supervisor's account can still come only from a seed file, so a file with at least that password in plain
  text is needed for the first start. Nothing was built to make the first account in another way.
- `tests/support/fixture.json` stays in the repository, with the passwords that the tests use. They open nothing
  unless someone copies that file as a seed without changing them.
- The only copy of `seed/demo.json` is now the one on the computer where it was made; Git no longer keeps it.

#### Questions

1. **The first supervisor without a file.** Should the program get a way to make the first supervisor's account
   without a password in a file, such as a command that asks for it? Proposal: yes, before any use with real data.
