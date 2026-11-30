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

### 14:56:49: a theme is chosen beside the language, and the pages are set in Nunito Sans Bold

#### What changed

- **Why.** Wanted were: a globe as the label of the menu of languages, and each language's own name beside its
  flag; a second menu to the left of it for the theme, with "auto" as the default, a crescent moon for dark, a sun
  for light, and half a sun with half a moon as its label; white on `#1A1D38` in the dark theme and the reverse in
  the light one; and Nunito Sans Bold as the font of everything.
- **The menu of languages.** `views/layout.html` shows the flag and the name of the language, in the closed menu and
  in its list, with a globe to its left. The names are those of `languages` in `config/app.json`.
- **Themes.** `themes` in `config/app.json` lists `auto`, `dark` and `light` with the icon of each; `defaultTheme`
  is `auto`. The new route `POST /theme` and its handler `chooseTheme` in `src/handlers/session.ts` keep the choice
  in the cookie `themeCookie`. `contextOf` in `src/app.ts` reads it, and the layout writes it as `data-theme` on
  the `html` element. The names of the themes are texts of the three locales, under `theme`.
- **Colours.** `public/style.css` writes each colour once, as `light-dark(<light>, <dark>)`. The theme sets
  `color-scheme`, and `auto` leaves the choice to the browser. Ink and paper are `#1a1d38` and `#ffffff`.
- **Icons.** `public/icons/globe.svg`, `theme.svg`, `sun.svg` and `moon.svg` were drawn. The style sheet uses them
  as masks, so they take the colour of the text in both themes. Emoji were not used: there is none of half a sun
  and half a moon, and they look different on every system.
- **The font.** `public/fonts/NunitoSans-Bold.woff` was made from the variable font of
  github.com/google/fonts/tree/main/ofl/nunitosans with fontTools: the weight fixed at 700, the letters limited to
  Latin with its European additions, saved as WOFF. It is 20 kB; the original is 571 kB. Its licence was copied
  beside it as `public/fonts/OFL.txt`, and `README.md` names the font. The whole page is set in it, in bold.
- **Assets.** An asset is now read as bytes, since a font is not text. Assets are sent with `assetHeaders`, which
  lets the browser keep them for a day; without that the font would be fetched again for every page and the text
  would change shape each time. `reply` in `src/web.ts` lets a header of a reply replace the standing header of
  the same name. The address of the style sheet carries `version`, a hash of all assets made at the start, so a
  changed style sheet is fetched at once. The content security policy allows fonts from the program itself.
- **One length for both cookies.** `languageSeconds` became `preferenceSeconds`, used by the language and the theme.
- **Narrow windows.** The two menus wrap below each other when the window is too narrow for both.
- **Tests.** 41, as before; none was added or changed. `spoken` in `tests/support/harness.ts` no longer expects
  `lang` to be the last attribute of `html`.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. crapper's highest score is 8.7, and dryer
  found nothing. A second copy of the program on port 8318 was driven in Chrome by a script. With the system set to
  light and then to dark, `auto` gave `#1a1d38` on white and white on `#1a1d38`. The cookie `dark` on a light
  system and `light` on a dark one gave the chosen theme. The font reported itself loaded, at weight 700. Pictures
  were looked at of the sign-in page and the overview in both themes, with the menus open, and at a width of 360.
  A theme that is not listed answered 404.
- **Documents.** `MAINTAINER.md`: the new section "Themes, icons and the font", and `public/` in the table of
  files. `TERMINOLOGY.md`: theme, icon, and asset widened. `README.md`: the theme under Usage, and the font under
  Acknowledgements. `DECISIONS.md`.
- **Replaced.** Languages as flags only, of 13:58:49, in
  [the language is chosen by flag in one menu, and errors stand below forms](#135849-the-language-is-chosen-by-flag-in-one-menu-and-errors-stand-below-forms):
  the name now stands beside the flag.

#### Assumptions

- **The theme is kept in the browser, not on the account,** since light and dark are a matter of the screen at
  hand. See question 1.
- **The names of the themes are translated:** "Automaattinen", "Tumma", "Vaalea" in Finnish, "Automatiskt", "Mörkt",
  "Ljust" in Swedish, "Auto", "Dark", "Light" in English (Requirement 0). "Auto" was not used in Finnish, where it
  means a car.
- **Everything is bold,** as "always Nunito Sans Bold" was read: body text, tables and fields, not only headings.
- **The other colours** (lines, links, the colours of the statuses and of errors) were kept and paired by hand for
  the two backgrounds.

#### Not done

- No test checks the theme, the icons, the names in the menu or the font: no requirement covers them (Rule 25).
- The pages were looked at in Chrome on Windows only. `light-dark()` and masks without a prefix need a browser
  from 2024 or later; an older one shows black on white without icons.
- The two menus do not close when something else is clicked, as that needs a script. Opening one closes the other.
- Only the bold weight of the font is in the project, with Latin letters.

#### Questions

1. **Where the theme is kept.** It is kept in a cookie of the browser. Should it be saved on the account, as the
   language is? Proposal: no.
2. **Requirements.** Should the theme, the font and the names in the menu of languages become requirements, so
   that tests can be written? Proposal: "Every page will offer a choice between an automatic, a dark and a light
   theme.", "The chosen theme will be remembered in the browser.", "The automatic theme will follow the setting of
   the browser or system."
3. **The names of the themes in Finnish and Swedish.** Are the translations above the wanted ones?

### 14:58:28: mutator's count after the theme

#### What changed

- **Checked.** mutator finished after the section of 14:56:49 was written. Of 185 changes of the code the tests
  noticed 120 and missed 64, and 1 was in code that no test runs: the check in `chooseTheme` that a theme is listed.
  The new misses are in the theme of a page and in the replacing of a header by `reply`; no requirement covers
  either, so no test was written (Rule 25).

### 15:04:54: the closed menus show an icon only, and the flags have one size

#### What changed

- **Why.** A closed menu showed the name of what was chosen, so its width changed with the choice: "Automaattinen"
  made it wider than "Tumma". The flag of the United Kingdom was also wider than the two others.
- **The closed menus** in `views/layout.html` show only the flag of the language or the icon of the theme. The
  names stand in the opened lists, beside the flags and icons. The name of what is chosen is kept for screen
  readers, as the `alt` text of the flag and the `aria-label` of the icon.
- **The theme `auto`** has an icon now, the half sun and half moon that also labels the menu: `themes` in
  `config/app.json` names `theme` for it. It shows in the closed menu and in the list.
- **The flags** were drawn again in one ratio, 8 to 5: `public/flags/fi.svg` from 18 to 11, `public/flags/en.svg`
  from 2 to 1, with the widths of their crosses kept; Sweden's is 8 to 5 by itself. `public/style.css` gives every
  flag, and the icon of a closed menu, the same box of 2 by 1.25 rem.
- **Tests.** 41, as before; none was added or changed.
- **Checked.** All 41 tests and `check-rules.sh` passed. A second copy of the program on port 8318 was measured in
  Chrome in all nine pairs of theme and language: both closed menus were 75 by 44 pixels every time, and the three
  flags 32 by 20. Pictures of two of the pairs were looked at.
- **Documents.** `MAINTAINER.md`: every theme has an icon. `DECISIONS.md`.
- **Replaced.** Of 14:56:49, in
  [a theme is chosen beside the language, and the pages are set in Nunito Sans Bold](#145649-a-theme-is-chosen-beside-the-language-and-the-pages-are-set-in-nunito-sans-bold):
  the name in the closed menu, and `auto` without an icon.

#### Not done

- No test checks the size of the menus or of the flags: no requirement covers them (Rule 25).
- The flags of Finland and the United Kingdom are not in their official ratios any more.

### 18:19:07: the landing page shows a clock and a snapshot, dates have one form, and demo customers are homes

#### What changed

- **Why.** Wanted were: demo customers that are homes, in Helsinki, Espoo, Vantaa, Kauniainen, Nurmijärvi, Kerava,
  Tuusula and Järvenpää, with fabricated people only; a landing page that shows the weekday, date and time, as in
  "Maanantai 30.11.2026 17:51:32", and a snapshot of the shifts of today with the ongoing ones, under three tabs,
  today, this week and this month; and dates that are written DD.MM.YYYY in every language.
- **The landing page.** `/` is now built by `src/handlers/landing.ts` and `views/pages/landing.html`, for both
  kinds of account. It holds the clock, the three tabs, the snapshot, and below them what the landing page held
  before: the overview of customers for the supervisor, the list of upcoming shifts for a cleaner. `landing` in
  `session.ts` and `overview` in `customers.ts` were taken out.
- **Tabs and periods.** The tabs are the routes `/`, `/week` and `/month`. `rangeOf` in `src/domain/dates.ts` gives
  a period's first and last day: today, Monday to Sunday of this week, or the first to the last day of this month.
- **The snapshot.** The new statement `shift.during` in `sql/queries/shifts.sql` reads the shifts of a period with
  their customer, address, assigned cleaners and status, and marks each `ended`, `ongoing` or `coming`. A cleaner
  gets only their own shifts, without the cleaners and the status. An ongoing shift has a frame around its row.
  The tab of today leaves out the column of the day.
- **The clock.** `clockOf` in `dates.ts` gives the hour, minute and second; `contextOf` in `src/app.ts` takes them
  from the same moment as the date. `public/clock.js`, the first script in the browser, counts the seconds on and
  fetches the page again at midnight. The content security policy in `config/app.json` now allows the program's
  own scripts.
- **Dates.** `dateFormat` in `config/app.json` is now the pattern `{day}.{month}.{year}`, and `dayFormat` the same
  with `{weekday}` before it. `showDate` fills a pattern; it no longer asks the language. `{{date}}` in a view
  writes a bare date, the new `{{day}}` a date with its weekday in the language of the page, used for the days of
  shifts. The weekday begins with a capital where it begins a cell or the clock, by the style sheet.
- **Views in views.** `{{view name}}` in a view puts another view in its place; `src/template.ts` was changed for
  it. `overview.html` and `myshifts.html` begin with a second-level heading now.
- **The menu.** The supervisor's menu has "Etusivu" first, and "Asiakkaat" leads to the overview on the landing
  page.
- **Narrow screens.** A table wider than the screen scrolls sideways by itself, in `public/style.css`.
- **The demo data.** `seed/demo.json` now holds 120 customers that are people at home addresses: 30 in Helsinki,
  22 in Espoo, 18 in Vantaa, 8 in Kauniainen, 10 in Nurmijärvi, 10 in Kerava, 11 in Tuusula and 11 in Järvenpää,
  with 138 recurrences and 40 one-off shifts. The supervisor and the 100 cleaners kept their passwords. The file
  it replaced was moved to `deletion/`.
- **Fabricated people.** A customer's name is one of 28 first names and one of 24 surnames put together at random.
  E-mail addresses end in `example.com`, which is reserved for examples. Telephone numbers now begin with `00`,
  the prefix for calls abroad, so that none can be a subscriber's number; they began with `040 000` before. The
  twelve street names are invented, such as Mielikuvituskatu and Keksitynkuja; postal codes and towns are real.
  Three cleaners whose names were those of well-known people got another surname. A search found no range of
  Finnish telephone numbers set aside for fiction.
- **The fixture.** The three customers of `tests/support/fixture.json` are people at home addresses too, with
  surnames that say they are for tests, and its telephone numbers and those of `setup.json` begin with `00`.
- **Tests.** 41, as before; none was added or removed. The helper `shown` of `tests/customer.test.ts` and Test 34
  now expect dates in the new forms.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. crapper's highest score is 8.7, and dryer
  found nothing. Of 191 changes of the code by mutator the tests noticed 127 and missed 63, and 1 was in code that
  no test runs, as before. `rangeOf` was run by hand for seven dates, among them a Sunday, a leap day and the turn
  of a year. A second copy of the program on port 8318, with the new seed, was driven in Chrome by a script, on
  Monday 2026-11-30 at 18:17: the clock read "Maanantai 30.11.2026 18:17:10" and three seconds later "…18:17:13";
  with the clock set to 23:59:58 the page fetched itself again; today held 24 shifts, 22 ended and 2 ongoing; the
  week held 163, from Monday 30.11. to Sunday 06.12.; the month held the same 24, since the day was the last of
  November. The weekday followed the language in Finnish, Swedish and English while the date stayed
  "30.11.2026". A cleaner saw 1 shift today and 9 in the week, all their own, and no cleaners or status. Pictures
  were looked at in both themes and at a width of 390.
- **Documents.** `MAINTAINER.md`: the new section "The landing page", the notation of views, the table of files,
  and how to keep the demo data fabricated. `TERMINOLOGY.md`: ongoing, coming, period, snapshot, tab, clock, and
  overview, view and asset changed. `TESTS.md`: the expectations of Tests 31 and 34. `README.md` and `AGENTS.md`: the
  landing page, the dates and the script. `DECISIONS.md`.
- **Replaced.** Of 13:40:08, in
  [the first version of the demo runs and is tested](#134008-the-first-version-of-the-demo-runs-and-is-tested):
  dates written the way of each language, pages without any script, and business customers in the demo data.
- **Rules.** `.js` files are checked for Rules 10, 12 and 13: by `check-rules.sh`, and by Test 39 through
  `commentMarks` in `tests/support/setup.json`.

#### Assumptions

- **Requirement 1 was kept:** the overview of customers stays on the landing page, below the snapshot. See
  question 2.
- **A cleaner has the landing page too,** with a snapshot of their own shifts only, and their list of upcoming
  shifts below it (Requirement 9).
- **This week and this month are those of the calendar,** whole, with the days already past. See question 3.
- **The clock must run,** since it shows seconds; that needs a script. See question 4.
- **The day of a shift keeps its weekday,** as the clock has one: "tiistai 01.12.2026". Other dates, such as
  customer since and absences, are bare.
- **The time of the clock and of "ongoing" is that of `timeZone` in `config/app.json`,** Europe/Helsinki, not that
  of the browser.
- **The texts** are "Etusivu", "Tänään", "Tämä viikko", "Tämä kuukausi", "Tilanne", "Päättynyt", "Käynnissä" and
  "Ei alkanut", with Swedish and English beside them in `locales/`.

#### Not done

- No test checks the landing page's clock, tabs, snapshot or the three states: no requirement covers them
  (Rule 25). `public/clock.js` is run by no test and its types are not checked; crapper and mutator were run on
  `src/` only.
- The snapshot is not renewed while the page stays open; only the clock runs. Fetching the page again shows the
  new state.
- On the two days a year when the clocks are moved, an open page shows the old time until it is fetched again.
- The names of the fabricated people were not compared with any register; a common name can be that of a living
  person by chance. The invented street names were not looked up on a map.
- A database that is already filled keeps its old customers: the new seed shows only after the demo data is
  started afresh, as `MAINTAINER.md` says. That was left to a human, as it removes a database.
- Tried in Chrome on Windows only, with Node.js 26; not with Node.js 22, and not on the server.
- The accessibility checklist was not gone through. The clock moves every second and cannot be paused.
- On the tab of this month the overview of customers stands below several hundred shifts.

#### Questions

1. **Requirements.** Should the landing page and the dates become requirements, so that tests can be written?
   Proposal: "The landing page will show the current weekday, date and time.", "The landing page will list the
   shifts of today.", "The landing page will mark each ongoing shift.", "The landing page will offer a choice
   between today, this week and this month.", "A date will be written as DD.MM.YYYY in every language."
2. **The overview.** It stands below the snapshot, because Requirement 1 puts it on the landing page. Should it
   move to a page of its own? That needs a change of Requirement 1. Proposal: yes.
3. **Week and month.** Are the calendar week and month wanted, or the next 7 and 30 days? On the last day of a
   month, "this month" now shows that day only.
4. **The script.** Is one script in the browser acceptable for the running clock? Without it the page would show
   the time at which it was fetched.
5. **Renewing the snapshot.** Should an open landing page fetch itself again, for instance every minute? It would
   close an open menu each time. Proposal: no.
6. **A cleaner's landing page.** Is the snapshot of their own shifts wanted there, above their list of upcoming
   shifts?
7. **Weekdays in lists.** Should the day of a shift keep its weekday, "tiistai 01.12.2026", or be bare?
8. **Names.** Should the surnames of the demo people be plainly invented, as in the fixture, so that no name can
   be a living person's? They would look less real.

### 20:53:18: the schedule is a grid, customers have a page of their own, and no page scrolls

#### What changed

- **Why.** Eight things were wanted: the customers on a page of their own, like the cleaners; the landing page
  renamed to the schedule ("Aikataulu", "Schema"); the username and the button to sign out on the right, to the
  left of the two menus; the name of the program in the middle, as a bold label and not a link; a clear mark of
  where the user is, with the item of the current page marked and not a link; no scrolling of the page, only of
  parts of it; "Week n" in place of the date and time on the tab of this week, and the name of the month on the
  tab of this month; and a schedule in place of the lists: for today a table with an hour a row and a customer
  a column, for this week an hour a row and a day a column, for this month a week a row and a day a column.
- **Answers.** Of the questions of 18:19:07, in
  [the landing page shows a clock and a snapshot](#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes):
  the overview moves to a page of its own (2). The wish for a week number and for the name of the month was
  read as the answer to (3): the week and the month of the calendar. Questions 1 and 4 to 8 stay open.
- **The customers page.** `/customers` is a new route for the supervisor, answered by `overview` in
  `src/handlers/customers.ts` with `views/pages/overview.html`. After a customer is removed, the supervisor is
  sent there.
- **A cleaner's shifts.** `/myshifts` is a new route, answered by `myShifts` in `src/handlers/cleaners.ts` with
  `views/pages/myshifts.html`. It holds the list of Requirement 9, which the schedule no longer holds. The
  supervisor gets "not found" there.
- **The schedule.** `src/handlers/landing.ts` became `schedule.ts`, and `views/pages/landing.html` became
  `views/schedule/schedule.html`. The new `src/domain/grid.ts` lays the shifts of a period out as columns and
  rows of cells, and four new views in `views/schedule/` draw them: `daygrid.html`, `weekgrid.html`,
  `monthgrid.html`, and `chip.html` for one shift in a cell.
- **Today.** A column for each customer with a shift today and a row for each hour, from the earliest beginning
  to the latest end. A shift fills every hour it touches. Its first cell holds its times, its state, and for the
  supervisor its cleaners, for a cleaner the address.
- **This week.** A column for each day, Monday to Sunday, and a row for each hour. A shift stands in the row of
  the hour it begins in, with its times and its customer.
- **This month.** A row for each week, with its week number, and a column for each weekday. A day shows its
  shifts one by one, or, when it has more than `scheduleDayFits` of them, 3 in `config/app.json`, how many there
  are and how many of them are unassigned. Days of another month are empty and grey.
- **Marks in the grid.** An unassigned shift is coloured and carries the text of its status, for the supervisor
  only; an ongoing shift has a frame; an ended one is grey. A line above the grid names the three. The row of
  the present hour and the column of today are marked. The statement `shift.during` now also gives `unassigned`.
- **The line of the period.** Under the heading stands, for today, the clock as before; for this week
  "Viikko 49", from the new `weekOf` in `src/domain/dates.ts`, which counts as ISO 8601 does; for this month its
  name, from the new group `month` of the locale files, by the new `monthOf`. Only the tab of today loads
  `public/clock.js`.
- **The top bar.** In `views/layout.html` the navigation is on the left, the name of the program in the middle
  as a `strong` label, and on the right the username, the button to sign out and the two menus. Below a width
  of 64rem the name has a row of its own; below 40rem the three parts stand below each other.
- **Where the user is.** `present` in `src/app.ts` gives every page `here`, its own name, and `place`, the item
  of the navigation it belongs to, from the new `places` in `config/app.json`. The item of the page itself is
  dark and not a link; the item above a page further in, such as a customer's page, is framed and underlined
  and stays a link. The tabs of the schedule are marked the same way. A cleaner's navigation holds "Aikataulu"
  and "Omat työvuorot".
- **No page scrolls.** `body` is as high as the window and hides what does not fit. `main` scrolls by itself
  below the top bar. The lists of customers, of cleaners and of a cleaner's shifts, and the grids, scroll inside
  a `div` of the class `scroll`, under table headings that stay in place. The rule that made a wide table
  scroll sideways on a narrow screen was taken out, since these parts do that now.
- **Style sheets.** `public/style.css` passed the 400 lines of Rule 13, so what only the schedule needs is in
  the new `public/grid.css`, which only the schedule loads.
- **Texts.** `title.landing` became `title.schedule`: "Aikataulu", "Schema", "Schedule". The group `landing`
  became `schedule`, lost `state` and got `weekNumber`, `shifts` and `unassigned`. `nav.home` became
  `nav.schedule`, "Aikatauluun". The group `month` holds the names of the twelve months.
- **Tests.** 41, as before. Test 31 was renamed and reads `/customers`. Test 7 reads `/myshifts` and is two
  lines longer, which moved Tests 8 to 12 down. Tests 4 and 38, and the helper `follow` of
  `tests/support/harness.ts`, start from `/customers`.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. crapper's highest score is 8.7, and
  dryer found nothing. Of 233 changes of the code by mutator the tests noticed 127 and missed 105, and 1 was in
  code that no test runs; the 42 more missed than before are in `grid.ts` and the new functions of `dates.ts`,
  which the tests run but do not check. `weekOf` was run by hand: 2026-11-30 gave 49, 2027-01-01 gave 53,
  2026-01-01 gave 1, 2024-12-30 gave 1, 2021-01-03 gave 53, 2020-12-31 gave 53, 2026-12-28 gave 53 and
  2027-01-04 gave 1. `gridOf` was run by hand on three shifts: one from 08:30 to 10:30 filled the rows 08, 09
  and 10; a day with three shifts, where two fit, showed "3" and "1 unassigned"; February 2027 had four weeks;
  no shifts gave no rows. A second copy of the program on port 8318, with a new database and its clock set to
  10:20, was driven in Chrome by a script through 20 pages, as the supervisor and as a cleaner, at widths of
  1440, 1200, 1000 and 390: on none was the page higher or wider than its window, and the name of the program
  stood in the middle of each. Today had 24 columns and 12 rows; the week had 163 shifts under "Viikko 49"; the
  month had the weeks 44 to 49 under "Marraskuu"; in Swedish stood "Vecka 49", in English "November". The clock
  read 10:21:06 and two seconds later 10:21:08. The tab of this week loaded no script, and the customers page
  one style sheet. A fault found this way was mended: at a width of 390 a cleaner's top bar was wider than the
  window, until its parts were put below each other.
- **Documents.** `MAINTAINER.md`: the sections "The schedule" and "The top bar and scrolling", the settings, the
  table of files, how to add a page, and the rules for changing the code. `TERMINOLOGY.md`: customers page,
  schedule, grid, week number, top bar, navigation and place are new; overview, tab and clock changed; snapshot
  was taken out. `TESTS.md`: Tests 7 and 31, and the lines of Tests 8 to 12. `README.md`. `DECISIONS.md`.
- **Replaced.** Of 18:19:07, in
  [the landing page shows a clock and a snapshot](#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes):
  the overview and a cleaner's list on the landing page, the snapshot as a list, and wide tables that scroll
  sideways on a narrow screen.

#### Assumptions

- **A cleaner keeps the schedule,** with their own shifts only, and has the page "Omat työvuorot" for the list
  of Requirement 9, since the schedule shows no list. See question 3.
- **An item of the navigation above a page further in stays a link.** On a customer's page "Asiakkaat" is marked
  but leads back to the customers page. See question 6.
- **On every tab of the schedule the item "Aikataulu" is marked and not a link;** the tabs lead between them.
- **The grid of today is not drawn to the minute.** A shift from 08:30 to 10:30 fills the rows of 08, 09 and 10;
  its exact times stand in its first cell.
- **In the week a shift stands only in the hour it begins in.** Filling every hour it touches would repeat each
  of some 160 shifts several times. See question 5.
- **A day of the month with more than three shifts shows two numbers,** not the shifts: the supervisor has some
  twenty shifts a day. See question 4.
- **The hours of a grid are those of its shifts,** not a fixed working day.
- **The name of the month stands without its year,** and the week number without the word for year. See
  question 7.
- **The number of a day in the month has two digits,** "01", as the day of a date has.
- **"Unassigned" is shown to the supervisor only;** a cleaner has no use for whether a shift still lacks others.
- **The whole part below the top bar scrolls** on a page that is not one list, such as a customer's page with
  its forms, and in a window too low for a list to have room. The top bar never moves.
- **The texts** are "Aikataulu", "Viikko", "työvuoroa" and "avointa", with Swedish and English beside them in
  `locales/`.

#### Not done

- `REQUIREMENTS.md` was not changed: Requirement 1 still puts the overview "at the landing page", while the
  overview is now on the customers page. Test 31 checks the customers page. See question 1.
- No test checks the schedule, its grids, the week number, the name of the month, the marks of the navigation
  or that no page scrolls: no requirement covers them (Rule 25). The tests only open these pages.
- Two shifts of one customer at the same hour of today would stand in one cell; that was not tried.
- The schedule is not renewed while it stays open: the states, and the mark of the present hour, are those of
  the moment the page was fetched. Only the clock runs.
- The days of the month already past are nearly empty in fresh demo data, because the seed makes its shifts
  from the day the database is filled.
- A day of the week or the month cannot be opened: only today has a grid by customer.
- Tried in Chrome on Windows only, with Node.js 26; not with Node.js 22, and not on the server. The style sheets
  use `:has`, `color-mix`, `light-dark` and `dvh`, which old browsers do not know.
- The accessibility checklist was not gone through, and the contrast of the coloured cells was not measured.
- At a width of 390 the top bar takes about a quarter of the height of the window.
- A database that is already filled, and a running server, show nothing of this until the server is started
  again; that was left to a human.

#### Questions

1. **Requirement 1.** It says "at the landing page", and the overview is now on the customers page. Proposal for
   its new words: "The supervisor will be able to see an overview of customers at the customers page."
2. **Requirements for the schedule.** Should it get requirements, so that tests can be written? Proposal: "The
   landing page will show a schedule of the shifts of today.", "The schedule will offer a choice between today,
   this week and this month.", "The schedule of this week will show the week number.", "The schedule of this
   month will show the name of the month.", "The navigation will mark the page the user is on.", "A date will
   be written as DD.MM.YYYY in every language."
3. **A cleaner's pages.** Are the schedule of their own shifts and the page "Omat työvuorot" both wanted?
4. **A full day of the month.** Is "24 työvuoroa, 8 avointa" right for a day with more than three shifts, and
   is three the right limit?
5. **Shifts in the week.** Should a shift stand only in the hour it begins in, or fill its hours as today's do?
6. **Pages further in.** On a customer's page "Asiakkaat" is marked and still a link. Is that wanted?
7. **The year.** Should the month have its year, "Marraskuu 2026", and the week too?
8. **Other days.** Should a day of the week or of the month open that day's grid by customer?
