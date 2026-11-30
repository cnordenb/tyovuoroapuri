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
- **The landing page is the schedule, and holds no list.** The overview of customers is on the customers page,
  `/customers`, although Requirement 1 still names the landing page; a cleaner's list of shifts (Requirement 9)
  is on `/myshifts`. A cleaner's schedule holds only their own shifts. Replaced: the overview and a cleaner's
  list on the landing page, below a snapshot.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **A period is today, the week from Monday to Sunday, or the calendar month,** each whole, with its days already
  past. [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **A shift of the schedule is ended, ongoing or coming,** as of the moment the page was made. "Upcoming" keeps its
  meaning: not yet ended.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)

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
- **One script runs in the browser:** `public/clock.js` makes the clock run and fetches the page again at midnight.
  Everything else works without it, and the schedule is not renewed by itself. `.js` files count as code for
  Rules 10, 12 and 13. Replaced: no script in the browser.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **A view can hold another view,** with `{{view name}}`, so the schedule is put together from views.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **The schedule is a grid for each period:** today an hour a row and a customer a column, this week an hour a
  row and a day a column, this month a week a row and a day a column. Today a shift fills the hours it touches;
  in the week it stands in the hour it begins in. Replaced: the snapshot, a list of the shifts of a period.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **The line under the schedule's heading names the period:** the clock for today, the ISO 8601 week number for
  this week, the name of the month for this month.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **A day of the month shows at most `scheduleDayFits` shifts one by one,** 3 now; above that it shows how many
  there are and how many are unassigned.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **The top bar has the navigation on the left, the name of the program in the middle as a label, and the
  account and the two menus on the right.**
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **The navigation marks where the user is.** The item of the page itself is marked and not a link; the item
  above a page further in is marked and stays a link. `places` in `config/app.json` says which item each page
  belongs to.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **Two style sheets:** `style.css` for every page and `grid.css` for the schedule, to keep each within Rule 13.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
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

## Tests

- **Tests use the program as a browser would:** each starts it with a database in memory and a stopped clock, and
  requests pages, follows links and sends forms.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
- **A test's number is in its name,** and follows the order in which the test files run, which is that of their names.
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)

## Documents

- **The first chapter of `MAINTAINER.md` is putting a new version on the server.**
  [2026-11-30 13:40:08](DEVLOG/DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested)
