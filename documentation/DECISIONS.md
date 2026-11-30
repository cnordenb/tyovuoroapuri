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
- **A period is a day, a week from Monday to Sunday, or a calendar month,** each whole. The schedule opens on the
  present one and can be browsed to the one before, the one after, and back. Replaced: only today, this week and
  this month. [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
- **A shift of the schedule is ended, ongoing or coming,** as of the moment the page was made. "Upcoming" keeps its
  meaning: not yet ended.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
- **Requirement 11 is read as met by the week of the customer page:** the upcoming shifts of the week shown
  stand in its grid, and those of later weeks are reached by browsing. The requirement says "list"; its wording
  is asked about.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **Only free cleaners are offered for a shift** (Requirements 20 and 21): the menu leaves out a cleaner who is
  blocked or already assigned, and says so when nobody is free. This held from the first version; the menu is
  now labelled "Vapaa siivooja".
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)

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
- **Three scripts run in the browser:** `public/clock.js` makes the clock of the top bar run, on every page, and
  fetches the schedule again at midnight; `public/finder.js` searches a list while the user types;
  `public/slots.js` fills the form of a new shift from the slot clicked. Everything works without them. `.js`
  files count as code for Rules 10, 12 and 13. Replaced: no script in the browser; a script on the landing page
  only; one script; two scripts.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
- **A view can hold another view,** with `{{view name}}`, so the schedule is put together from views. A second
  word tells the view what it is about: `{{view sure customer}}` sets `what` and puts the values of `customer`
  first.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **The schedule is a grid for each period:** a day an hour a row and a city a column, a week an hour a row and
  a day a column, a month a week a row and a day a column. A shift stands in the hour it begins in. Replaced: the
  snapshot, a list of the shifts of a period; a column for each customer in the grid of today.
  [2026-11-30 18:19:07](DEVLOG/DEVLOG1.md#181907-the-landing-page-shows-a-clock-and-a-snapshot-dates-have-one-form-and-demo-customers-are-homes)
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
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
- **A shift is managed inside its entry on the customer page:** an upcoming shift has the button "Toiminnot",
  the `summary` of a `details` drawn as a button, and under it the forms to assign, change and remove; an ended
  shift shows who was assigned. After any of them, and after a shift is added, the page shows the week of that
  shift. The table of recurrences stays below the week. Replaced: a `summary` shown as a word with an arrow.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **A shift is added by clicking a slot of the week on the customer page.** The slot opens one form above the
  page, with its day and hour filled in; ticking "Toistuu viikoittain" makes a recurrence on that weekday from
  that day on. A form that cannot be right gives the customer page again with an error. Replaced: a page for
  a new one-off shift and a page for a new recurrence, each reached by a link.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **Removing asks first.** A customer, a cleaner, a shift, a recurrence and an absence are each removed only
  after "Kyllä" is chosen in a question that opens above the page; "Ei", Escape or a click beside it leaves
  everything as it was. The question is a `dialog` with the attribute `popover`, and needs no script.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **A week always shows the hours 06:00 to 18:00,** `weekFirstHour` and `weekLastHour`, on the schedule, a
  customer page and a cleaner page, also when it has no shifts; an hour outside them shows only when a shift
  begins there. A day shows the hours of its shifts as before. Replaced: a week from its first beginning to
  its last end.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **A cleaner has a city,** asked when the cleaner is added or changed, shown in the list and on the cleaner
  page, and kept in the table `cleaner_home`. The demo data gives each cleaner one of the customers' cities.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **The lists of customers and cleaners can be narrowed to a city,** by a menu beside the search with "Kaikki"
  first. A customer's city is read from the address, a cleaner's is their own.
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
- **The kind of a shift is a stripe of colour at its left on the customer page:** `--accent` for a recurring
  shift, `--oneoff` for a one-off shift. The background keeps telling unassigned, ongoing and ended.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **A person's page is headed by what the person is,** as "Asiakas: Kari Leinonen" and "Siivooja: Aada Laine".
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
- **A note is one text for each customer and each cleaner,** of at most `maxNotesLength` characters, seen and
  saved by the supervisor on that person's page. Without a note the page has the button "Lisää muistiinpano",
  which opens the field; a saved note stands as text under "Muistiinpano", with the button "Muokkaa
  muistiinpanoa". Notes are kept in tables of their own, so that a database made before them needs no change,
  and the demo data holds none. Replaced: a field that always showed.
  [2026-11-30 23:40:54](DEVLOG/DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes)
  [2026-12-01 00:21:45](DEVLOG/DEVLOG2.md#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city)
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
- **The top bar has the navigation on the left, the name of the program in the middle as a label with the clock
  beside it, and the account and the two menus on the right,** with a padding of up to 7.5rem at both ends. In
  a window narrower than 112rem the name and the clock have a row of their own. Replaced: 3rem and 100rem.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
  [2026-11-30 22:22:55](DEVLOG/DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact)
- **The navigation marks where the user is.** The item of the page itself is marked and not a link; the item
  above a page further in is marked and stays a link. `places` in `config/app.json` says which item each page
  belongs to.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
- **Three style sheets:** `style.css` for every page, `bar.css` for the top bar and `grid.css` for the schedule,
  to keep each within Rule 13. Replaced: two style sheets.
  [2026-11-30 20:53:18](DEVLOG/DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls)
  [2026-11-30 21:24:33](DEVLOG/DEVLOG1.md#212433-the-schedule-is-browsed-by-day-week-and-month-and-the-clock-is-in-the-top-bar)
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
