# Development log, part 1

Part 1 of the development log. It goes on in [part 2](DEVLOG2.md). The decisions made in the log are listed in
[DECISIONS.md](../DECISIONS.md).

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

### 21:24:33: the schedule is browsed by day, week and month, and the clock is in the top bar

#### What changed

- **Why.** Seven things were wanted: the date and time in the top bar, to the right of the name of the program,
  on every page; the tabs renamed to day, week and month, and a way to browse days, weeks and months, not only
  the present ones; a schedule that does not take the whole width of the window; cities in place of customers
  as the columns of a day; a customer shown in the schedule as its address, not its name; the day, week or month
  named in the middle, not on the left; and the navigation a little further from the left edge.
- **Answers.** Of the questions of 20:53:18, in
  [the schedule is a grid](#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls):
  other days, weeks and months can be opened (8). The wish for a running clock on every page was read as the
  answer to question 4 of 18:19:07, in
  [the landing page shows a clock and a snapshot](#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes):
  one script in the browser is accepted. The other questions of both sections stay open.
- **The clock.** It left the schedule and stands in the top bar of every page, the sign-in page too, as
  "30.11.2026 10:47:15", without the weekday. `frame` in `src/app.ts` gives every page `clock`, with the moment
  as a number, the time zone and `dateFormat`. `public/clock.js` was written again: it reads those three from
  the clock and tells the time with the browser's own `Intl`, so the date turns at midnight and the clock
  follows a change of summer time. At midnight it fetches the schedule again; any other page it leaves alone.
- **Periods.** `today` became `day` in `src/domain/dates.ts`, where one table, `periods`, now holds the range
  and the step of each period. New there: `stepped`, `dateOf`, `pathOf` and `periodNames`. The tabs read
  "Päivä", "Viikko" and "Kuukausi".
- **Browsing.** New routes `/day`, and `/day/:year/:month/:day` and the same for `week` and `month`, show the
  period that holds that date. The schedule has a link to the period before and one to the period after, on
  either side of the name of the period, and on the left "Tänään", "Tämä viikko" or "Tämä kuukausi", which
  leads back and is marked while the present period is shown. The tabs keep the chosen date. In the week a day's
  heading leads to that day; in the month a day's number leads to that day and a week number to that week.
- **The line of the period.** In the middle: "Maanantai 30.11.2026" for a day, "Viikko 49" for a week,
  "Marraskuu 2026" for a month.
- **Cities.** The grid of a day has a column for each city with a shift that day, in the order of the alphabet.
  `cityPattern` in `config/app.json` reads the city from the customer's address. A shift stands in the hour it
  begins in, as in the week; `daygrid.html` was moved to `deletion/`, and `weekgrid.html` became `hourgrid.html`,
  which draws both.
- **Addresses.** `chip.html` shows the address of the customer in place of the name, in all three grids. On a
  day the supervisor's chip also names the cleaners.
- **Width.** The schedule has the width of the other pages, 72rem at most. The top bar keeps the whole width,
  with a padding of up to 3rem at its ends, which moves the navigation in from the edge.
- **The top bar.** The name of the program and the clock are one part of `views/layout.html`, laid over the
  middle of the bar in a window of 100rem or more, and on a row of their own in a narrower one.
- **Style sheets.** The styles of the top bar moved from `public/style.css`, which had 397 lines, to the new
  `public/bar.css`. `style.css` has 208 lines now.
- **Texts.** The group `schedule` of the locale files: `day`, `week`, `month`, `current` with the three names
  of the present period, `browse`, `earlier`, `later` and `elsewhere` are new; `today` and `weekNumber` went.
- **Tests.** 41, as before. The helper `crawl` of `tests/support/harness.ts`, which Test 5 uses, now opens one
  page of every kind: it takes two routes that differ only in their numbers for the same kind. Without that it
  would follow the links to the next day without end.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. crapper's highest score is 8.7, after
  `show` in `clock.js`, which scored 20, was split in three; dryer found nothing. Of 241 changes of the code
  by mutator the tests noticed 135 and missed 105, and 1 was in code that no test runs. By hand:
  `dateOf` gave no date for 30.02.2026, for month 0 and for the year 99999, and one for 29.02.2024; `stepped`
  went from 31.12.2026 to 01.01.2027 by day, from 31.01.2026 to 01.02.2026 and from 31.12.2026 to 01.01.2027 by
  month; the week of 01.01.2027 ran from 28.12.2026 to 03.01.2027; four shifts in two cities and at one address
  without a postal code gave the columns Espoo, Helsinki and one without a name, last. A second copy of the
  program on port 8318 was driven in Chrome by a script through 21 pages, as the supervisor and as a cleaner,
  at widths of 1920, 1440 and 390: no page was higher or wider than its window; the name of the program stood
  in the middle at every width, with the clock to its right or below it; the grid was 1152 wide in windows of
  1920 and 1440; a day had the columns Espoo, Helsinki, Järvenpää, Kauniainen, Kerava, Nurmijärvi, Tuusula and
  Vantaa; the links led from 30.11. to `/day/2026/12/01`, from there to the week 49, from the week to
  `/day/2026/12/02`, from November to December and to a day of it, and back to the present month;
  `/day/2026/02/30` gave "not found"; the clock read 07:45:16 and two seconds later 07:45:18. With the copy's
  clock set to 23:59:35, the schedule fetched itself again at midnight and showed "Tiistai 01.12.2026", and the
  customers page stayed as it was while its clock went on to "01.12.2026 00:00:01". A fault found this way was
  mended: in the week the heading of today, now a link, had the colour of its background.
- **Documents.** `MAINTAINER.md`: "The schedule" written again, the clock and the top bar, the settings, the
  table of files and the three style sheets. `TERMINOLOGY.md`: city and browse are new; period, grid, tab and
  clock changed. `TESTS.md`: the expectation of Test 5. `README.md`. `DECISIONS.md`.
- **Replaced.** Of 20:53:18, in
  [the schedule is a grid](#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls):
  a column for each customer in the grid of today, where a shift filled its hours; the clock under the heading
  of the schedule; the periods as today, this week and this month only; and two style sheets. Of 18:19:07: the
  page fetched again at midnight wherever the clock ran.

#### Assumptions

- **A day is named with its date,** "Maanantai 30.11.2026", though the wish said "Monday": without the date a
  browsed day could not be told from the same weekday of another week. See question 1.
- **A month is named with its year,** since nothing else on its grid says it. A week is not: its columns carry
  their dates. See question 1.
- **The city is read from the address,** because a customer has no field for it. See question 2.
- **The whole address stands in a chip,** postal code and city too, also under the column of its city.
- **In a day a shift stands only in the hour it begins in,** as in the week: a city has several shifts at once,
  so one shift can no longer fill a column. Its times stand in its chip.
- **The supervisor's chip of a day names the cleaners,** as the grid of today did before.
- **The address of a period is a date in it,** as year, month and day, so that the routes need only numbers.
- **The tabs keep a chosen date,** and lead to the present period when none was chosen.
- **The clock in the top bar has no weekday,** as the wish wrote it: "DD.MM.2026 hh:mm:ss".
- **Below a width of 100rem the name and the clock have their own row:** on one row a long username would run
  into the clock. See question 4.
- **The schedule is at most 72rem wide,** as the other pages are. See question 3.
- **A page with a form is not fetched again at midnight;** only its clock goes on.
- **The texts** are "Päivä", "Viikko", "Kuukausi", "← Edellinen", "Seuraava →", "Selaa" and "Muu", with Swedish
  and English beside them in `locales/`.

#### Not done

- No test checks the clock, the browsing, the cities or the addresses in the schedule: no requirement covers
  them (Rule 25). The tests open the schedule of the present day, week and month, and one dated page of each.
- `public/clock.js` is run by no test; it was tried in Chrome only.
- Recurrences make shifts for `horizonWeeks` ahead of today only: a month far ahead is empty, and so is the
  time before the database was filled.
- A city of two words, or an address written another way than "street, 00000 City", was not tried with real
  data; such an address may come under "Muu".
- The schedule is still not renewed while it stays open, except at midnight.
- Tried in Chrome on Windows only, with Node.js 26; not with Node.js 22, and not on the server.
- The accessibility checklist was not gone through. The clock moves every second and cannot be paused.
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **The name of the period.** Is "Maanantai 30.11.2026" right for a day, or is the weekday alone wanted? And is
   the year wanted after the month, "Marraskuu 2026"?
2. **The city.** Should a customer get a field of its own for the city, in place of reading it from the address?
   That changes the database, the form of a customer and the demo data. Proposal: yes, when the demo goes on.
3. **The width.** Is 72rem, 1152 points, the right width for the schedule?
4. **A window narrower than 1600 points.** The name and the clock then stand on a row above the navigation. Is
   that wanted, or should the clock give way first?
5. **The address in a chip.** Should it be the street only, without postal code and city, under a city's column?
6. **Requirements.** Should the clock and the browsing get requirements, so that tests can be written? Proposal:
   "Every page will show the current date and time.", "The user will be able to browse the schedule by day, by
   week and by month.", "The schedule of a day will have one column for each city."

### 22:22:55: the lists are searched and sorted, a cleaner's page shows their week, and the month is compact

#### What changed

- **Why.** Seven things were wanted: a month that is not half empty space; a schedule a little wider, half-way
  back to what it was before; the date of a day at the right, against the link to the next day, so that it
  stays in place while browsing; no city in a shift of a day, since the column names it; the navigation further
  from the left edge; a field to search and a menu to sort by on the customers page and the cleaners page; and
  the week's schedule of a cleaner on the cleaner page.
- **Answers.** Of the questions of 21:24:33, in
  [the schedule is browsed by day, week and month](#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar):
  the weekday and date stay in the name of a day (1, in part: the year of the month was not spoken of); the
  width was too small (3); the city goes from the address in a day's grid (5, in part: see question 1 below).
  Questions 2, 4 and 6 stay open.
- **The month.** The fault was reproduced on a copy of the database in use: the grid of the month was stretched
  to the height of the window, so that in a window of 1920 by 1000 a row of December was 148 points high where
  its content needs 84. The stretching was taken out of `public/grid.css` and `public/style.css`: a grid is now
  as high as its rows need, and the box around it ends where it ends. December is 461 points high in the same
  window, where it was 781.
- **Width.** `main.wide` in `public/style.css`, which `views/layout.html` gives the schedule, is half-way between
  72rem and the whole window: 1520 points in a window of 1920, where it was 1152 and before that 1888.
- **The name of a day.** `.dated` in `public/grid.css` sets it against the right. Its place is 18rem wide, so
  that the links on both sides stay where they are.
- **The city.** `cityPattern` in `config/app.json` now names two parts, `city` and `rest`. `located` in
  `src/domain/grid.ts` gives a shift of a day the `rest` as its address: "Mallikodinkatu 18, 02230". The week
  and the month keep the whole address.
- **The top bar.** Its padding grew from 3rem at most to 7.5rem: the navigation begins 115 points from the edge
  in a window of 1920, where it began at 48. The name of the program and the clock have a row of their own below
  112rem, where it was 100rem.
- **Search and sort.** New: `src/domain/listing.ts` with `found` and `sorted`, `listPage` in
  `src/handlers/outcomes.ts`, the view `views/pages/finder.html`, and the settings `searches` and `sorts`.
  `Context` in `src/app.ts` has `query`, what follows the question mark of the address. The overview has a
  column for the address, and its statement gives `address` and `next_shift`.
- **A cleaner's week.** `scheduleOf` in `src/handlers/schedule.ts` makes the model of a period for any cleaner
  and any address; the schedule and `cleanerPage` both use it. New route `/cleaners/:id/week/:year/:month/:day`.
  `views/schedule/browse.html` was cut out of `schedule.html` so that `views/pages/cleaner.html` can use it. The
  setting `sheets` says which pages load `grid.css`.
- **Texts.** New groups `list` and `sort` in the locale files, and `cleaner.week`.
- **Tests.** 41, as before; none was added or changed.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. crapper's highest score is 8.7; dryer
  found nothing. Of 258 changes of the code by mutator the tests noticed 139 and missed 118, and
  1 was in code that no test runs. By hand: `found` kept "Äkäkuja" for "ÄKÄ", one row of four for
  "espoo koe", none for "xyz" and all for nothing; `sorted` put Å and Ö after Z in Finnish and after A and O in
  English, rows without a next shift last, and left its input as it was; a day's grid gave "Koetie 3 B 12, 02100"
  under Espoo and the whole of an address without a postal code. A second copy of the program on port 8318 was
  driven in Chrome through 30 pages, as the supervisor and as the cleaner with the longest username, at widths of
  1920, 1792, 1440 and 390: no page was higher or wider than its window; the date of a day ended 16 points
  before the link to the next day for Monday and for Wednesday alike; the grid ran from 200 to 1720 of 1920; the
  customers page gave 5 rows for "ESPOO katu" sorted by name, 40 for "ä", none for a search with a quotation
  mark and angle brackets, which came back in the field as typed, and its first order for a column that is not
  offered; the cleaners page gave 8 rows for "lehto"; a cleaner page showed week 49 with two shifts, the next
  week at `/cleaners/21/week/2026/12/07`, and "not found" for 30.02.2026; at 1792 the clock ended 44 points
  before the longest username.
- **Documents.** `MAINTAINER.md`: the new chapter "Search and sort in the lists", and in "The schedule" the
  width, the parts, the name of a day, the city and a cleaner's week; the settings; the table of files; the top
  bar. `TERMINOLOGY.md`: cleaners page, cleaner page, search and sort are new. `README.md`. `DECISIONS.md`.
- **Replaced.** Of 21:24:33, in
  [the schedule is browsed by day, week and month](#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar):
  the schedule as wide as the other pages; the name of a day in the middle; the whole address in a shift of a
  day; the row of the name and the clock below 100rem. Of 20:53:18, in
  [the schedule is a grid](#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls):
  a grid that fills the height of the window.

#### Assumptions

- **"Half the table is empty space" was read as the stretched rows.** The other reading, that most days of the
  present month have no shifts, is true of a database filled today, and was left as it is. See question 2.
- **The postal code stays in a shift of a day;** only the city was named as redundant. See question 1.
- **Only the name of a day stands at the right.** A week and a month are named in the middle as before. See
  question 3.
- **The padding of the top bar grew at both ends,** so that the bar stays even.
- **A list is searched and sorted when its button is pressed,** not while typing: the pages work without a script.
- **Search looks in the name and the address of a customer,** and in the name, phone, email and username of a
  cleaner. The overview got a column for the address, so that what is found can be seen.
- **Sorting is in rising order only.** The first choice of the customers page is the status, the order of
  Requirement 2; of the cleaners page, the name.
- **A cleaner's week can be browsed** like the schedule, and stands below the absences.
- **No shift is marked unassigned on a cleaner page:** it shows what that cleaner does, not what a shift lacks.
- **The texts** are "Haku", "Järjestys", "Näytä", "Ei hakutuloksia." and "Viikon työvuorot", with Swedish and
  English beside them in `locales/`.

#### Not done

- No test checks the search, the sorting, a cleaner's week or the look of the schedule: no requirement covers
  them (Rule 25).
- The present month of a database filled today is still empty before today.
- A list of 120 rows is searched and sorted in the program at every request; that was not timed with more rows.
- Tried in Chrome on Windows only, with Node.js 26; not with Node.js 22, and not on the server.
- The accessibility checklist was not gone through.
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **The postal code.** Should a shift of a day show "Mallikodinkatu 18" only, without "02230"? It is one
   setting: `cityPattern` would be `^(?<rest>.*?),?\s*\d{5}\s+(?<city>.+)$`.
2. **Demo data in the past.** Should the seed also make the shifts of some weeks before the day the database is
   filled, so that the present month is never empty? That changes how a recurrence makes its shifts.
3. **The name of a month.** Should "Marraskuu 2026" stand at the right as well, so that the year stays in place?
4. **Sorting.** Is a falling order wanted too, and should the list follow the menu without the button? The
   second needs a script in the browser.
5. **Requirements.** Should search, sorting and a cleaner's week get requirements, so that tests can be written?
   Proposal: "The supervisor will be able to search the list of customers.", "The supervisor will be able to
   sort the list of customers.", the same two for cleaners, and "A cleaner page will show the shifts of the
   cleaner's week."

### 23:40:54: lists are searched while typing and sorted by their headings, and a customer page shows a week and notes

#### What changed

- **Why.** Seven changes were wanted: a search that needs no button; sorting by the column headings in place of
  the menu; a schedule on the customer page, with one-off and recurring shifts told apart by colour; a heading
  that says whether a page is of a customer or of a cleaner; notes on both; scrollbars that always show and are
  twice as wide; and no "customer since" in the form of a new customer.
- **Search while typing.** New: `public/finder.js`. It fetches the page again 150 milliseconds after the last
  key and puts the `#list` of the answer in place of the one shown; the address follows. `listPage` in
  `src/handlers/outcomes.ts` stays the one place that searches and sorts. The button is gone from
  `views/pages/finder.html`. The new setting `scripts` says which pages load a script, and `connect-src 'self'`
  was added to the content security policy so that the script may fetch.
- **Sorting by headings.** The menu is gone. New: `views/pages/heads.html` makes the headings of a list from
  the setting `sorts`, each a link that sends `sort` and `order`. A heading sorts in rising order and, chosen
  again, in falling order; the heading in use carries `aria-sort` and an arrow. New setting `sortOrders`.
  `sorted` in `src/domain/listing.ts` takes the direction.
- **The customer page shows a week.** `scheduleOf` in `src/handlers/schedule.ts` takes a customer as well as a
  cleaner. The statement `shift.during` gives each shift its `kind`, `recurring` or `oneoff`, whether it is
  upcoming, and how many cleaners it needs. On the customer page `views/schedule/chip.html` draws a shift with
  a stripe in the colour of its kind, the number of cleaners it needs and its cleaners. An upcoming shift also
  has `views/schedule/tending.html`, a closed `details` with the forms to assign, change and remove; an ended
  shift shows who was assigned. The legend names the two kinds. New route
  `/customers/:id/week/:year/:month/:day`. After a shift is added, changed, removed or assigned, the week of
  that shift is shown. The table of upcoming shifts is gone. The table of recurrences stays, in a box that
  scrolls sideways in a narrow window. `sheets` gives the customer page `grid.css`.
- **Headings.** A customer page is headed "Asiakas:" and the name, a cleaner page "Siivooja:" and the name.
- **Notes.** New: the tables `customer_note` and `cleaner_note` in `sql/schema.sql`, the statements
  `customer.note` and `cleaner.note`, the routes `/customers/:id/notes` and `/cleaners/:id/notes`, `noting` and
  `notesOf` in `outcomes.ts`, `parseNotes` in `src/domain/parse.ts`, the view `views/forms/notesform.html` and
  the setting `maxNotesLength`, 2000. On both pages the details stand at the left and the notes at the right.
- **Scrollbars.** `public/style.css` draws every scrollbar: `--bar` wide, 2rem, and shown without hovering.
- **Customer since.** The form of a new customer has no such field; `addCustomer` in
  `src/handlers/customers.ts` sets it to the day of adding. `parseNewCustomer` in `parse.ts` reads that form,
  `parseCustomer` the form of a change.
- **Texts.** New: `shift.week`, `shift.recurring`, `shift.oneoff`, `notes.heading`. Removed: `list.sort`,
  `list.show`, `cleaner.week`, `shift.upcoming`.
- **Tests.** 41, as before. Tests 13, 19, 22 and 23 now read the upcoming shifts of the customer page from its
  grid. Tests 20 and 21 count the recurring shifts of each week up to the horizon and of one week past it. In
  `tests/support/harness.ts`, `upcoming` and `recurringOn` are new, `cells` reads any element, and `links`
  reads an address with a query.
- **Checked.** All 41 tests, `npm run check` and `check-rules.sh` passed. With the customer taken out of
  `shift.during`, Tests 13, 14, 15, 17, 18, 19, 22 and 23 failed; with every kind `oneoff`, Tests 20 and 21;
  with `tending.html` cut before its `details`, Tests 15, 16, 22 and 23; each breakage was undone. crapper's
  highest score is 8.7, after `renew` in `finder.js` was split in three; dryer found nothing. Of 272 changes of
  the code by mutator the tests noticed 147 and missed 120, and 5 were in code that no test runs: `parseNotes`,
  `noting`, and one older line of `session.ts`. By hand: `sorted` gave "Åke, Zorro, anna" in falling Finnish
  order and its reverse in rising order, a row without a date last both ways, and left its input as it was;
  `parseNotes` gave "ei maanantaisin" for the same with blanks around it, an empty text for blanks, a text of
  2000 characters whole and nothing for 2001; a customer added without "customer since" showed 01.12.2026, the
  day of the tests' clock; notes of 2001 characters were answered "not found". A second copy of the program on
  port 8318 was driven in Chrome through 24 pages at widths of 1920, 1440 and 390, with scrollbars shown: no
  page was higher or wider than its window; "espoo katu" typed key by key gave 5 rows without a new page, with
  the field still in use and the address holding `search=espoo+katu`; "lehto" gave 8 cleaners; a search with
  a quotation mark and angle brackets gave "Ei hakutuloksia."; the heading of the address with "espoo" typed
  gave 22 rows by address with `aria-sort="ascending"`; the heading of the name chosen twice gave the names from Ville
  backwards; a customer page was headed "Asiakas: Kari Leinonen" and showed week 49 with a one-off shift
  striped in `#a21caf` and a recurring one in `#0b5cad`, in the dark theme `#f0abfc` and `#8fc2ff`; the next
  week was at `/customers/14/week/2026/12/07`; assigning a second cleaner there came back to
  `/customers/14/week/2026/12/12` with both cleaners; notes with angle brackets, an ampersand, quotation marks
  and a new line came back as typed; a cleaner page was headed "Siivooja: Aada Johansson" and kept its notes;
  the form of a new customer had no "customer since" and the form of a change had it; the scrollbars of a
  list, of `main` and of a grid were 32 points wide.
- **Documents.** `TESTS.md`: the lines of Tests 13 to 26, and what Tests 13 and 15 to 23 expect.
  `TERMINOLOGY.md`: notes, kind and customer page are new; cleaner page and sort were changed, and cleaner page
  was moved below the terms it uses. `MAINTAINER.md`: the new chapter "The pages of a customer and of a
  cleaner"; "Search and sort in the lists"; in "The schedule" the week of one person and the customer page;
  scrollbars; the settings; the two scripts; the example of "SQL". `README.md`. `AGENTS.md`: two scripts run in
  the browser. `DECISIONS.md`.
- **Answers.** Of the questions of 22:22:55, in
  [the lists are searched and sorted](#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact):
  the list follows what is typed, without a button (4). Questions 1, 2, 3 and 5 are still open.
- **Replaced.** Of 22:22:55, in
  [the lists are searched and sorted](#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact):
  the form with a menu to sort by and a button; the first of `sorts` as the order when none is chosen. Of
  21:24:33, in
  [the schedule is browsed by day, week and month](#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar):
  one script in the browser. Of 13:40:08, in
  [the first version of the demo runs and is tested](#134008-the-first-version-of-the-demo-runs-and-is-tested):
  the table of upcoming shifts on the customer page; "customer since" asked for a new customer.

#### Assumptions

- **"Instant" was read as while typing:** the list follows 150 milliseconds after the last key. A heading
  sorts by a link, which loads the page.
- **A heading chosen again turns the order.** A falling order was not asked for.
- **Until a heading is chosen the list keeps its first order,** on the customers page that of Requirement 2.
- **The first column of the overview is headed "Nimi",** where it was "Asiakas": the headings are the texts of
  `sort`.
- **The schedule of the customer page is a week that can be browsed,** like that of the cleaner page. The ended
  shifts of the week show too, without forms.
- **The colour of a kind is a stripe at the left of a shift,** blue for recurring and purple for one-off,
  because the background already tells unassigned, ongoing and ended. Kinds are coloured on the customer page
  only.
- **The forms of a shift are in a closed `details`, "Toiminnot",** so that a shift stays small in its cell.
- **Notes are one text for each person,** of at most 2000 characters, seen and saved by the supervisor only,
  with a button of its own. The demo data holds none.
- **"Customer since" stays** on the customer page, in the overview and in the form that changes a customer.
- **"Always visible" was read as shown without hovering wherever something scrolls,** and of one size. Nothing
  that does not scroll got a scrollbar. 2rem is about twice the 15 to 17 points of a usual scrollbar.
- **The details and the notes stand side by side** in a wide window, so that the week comes higher on the page.

#### Not done

- No test checks the search, the sorting, the notes, the headings, the colours or the scrollbars: no
  requirement covers them (Rule 25). No test runs `public/finder.js`.
- Requirement 11 says "list", and the customer page no longer lists; see question 1.
- In Firefox the scrollbars keep their own width. Only Chrome on Windows was tried, with Node.js 26; not
  Firefox, Safari, Node.js 22 or the server.
- The forms inside a shift were not tried with the keyboard alone, and the accessibility checklist was not gone
  through.
- At a width of 390 the week of the customer page is read by scrolling its box sideways.
- A running server shows nothing of this until it is started again; that was left to a human. The tables of the
  notes are made at that start.

#### Questions

1. **Requirement 11.** It reads "A customer page will list the upcoming shifts of the customer." The page now
   shows the shifts of one week in a grid, ended ones too, and later weeks by browsing. Proposal: "A customer
   page will show the shifts of the customer as a schedule of a week."
2. **Notes.** Should a cleaner see the notes of the customers of their shifts, such as "extra attention to the
   living room"? Now only the supervisor sees notes. Should the demo data hold some? And should notes get a
   requirement, so that a test can be written? Proposal: "The supervisor will be able to keep notes about a
   customer.", and the same for a cleaner.
3. **"Customer since" when changing a customer.** The form of a change still has the field. Should it go from
   there too, so that the date is only ever the day of adding? Proposal: keep it, to mend a mistake.
4. **Scrollbars.** Is 2rem the width meant? And should a place that has nothing to scroll show an empty
   scrollbar as well? Proposal: no. Firefox cannot be given a wider scrollbar by a page.
5. **The table of recurrences** still stands below the week of the customer page: it is the only place where a
   recurrence is removed. Should it stay there? Proposal: yes.
