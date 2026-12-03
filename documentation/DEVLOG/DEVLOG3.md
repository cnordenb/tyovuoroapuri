# Development log, part 3

Part 3 of the development log. It follows [part 2](DEVLOG2.md), where the day 2026-12-01 begins. The decisions
made in the log are listed in [DECISIONS.md](../DECISIONS.md).

- [2026-12-01](#2026-12-01)
- [2026-12-02](#2026-12-02)

## 2026-12-01

### 15:21:41: a shift fills its slot, with the pencil at its top right and the assign button along its foot

#### What changed

- **Why.** On the customer page a shift left a strip of its cell free, its two buttons stood on a line of
  their own between the times and the rest, and the button that assigns was a small picture.
- **Width.** In `public/grid.css` the margin and the `right` that kept a shift from the right edge of its
  cell were taken out, with the rule that moved the "+" of a slot to the right. A shift is now 4 and 5
  pixels from the edges of its cell; it was 4 and 17.
- **Layout.** A shift with buttons, `.chip:has(.tend)`, is a grid of two columns: the times and the pencil in
  the first row, then the cleaners, the need and the mark, and the button that assigns in the last row,
  which takes the height left over. The floats are gone.
- **The button that assigns** comes after the pencil in `views/schedule/tending.html` and holds its name,
  `assign.heading`, as text beside its picture. A window narrower than 56rem hides the text.
- **Blocks too low.** `stretch` in `public/scripts/fold.js` gives a block whose content does not fit the
  class `tight`, which hides the need and the mark, and if it still does not fit the class `short`, which
  lays the button that assigns unseen over the whole block and leaves the pencil. `loosen` takes both away
  before the grid is fitted again.
- **Tests.** 42, unchanged. None was written: no requirement speaks of the look of a shift (Rule 25), and no
  test runs a browser.
- **Checked.** All 42 tests passed, with `npm run check`. In Chrome and in Firefox, both headless, the
  customer page was measured at 1920x1300, 1920x1000 light and dark, 1600x900, 1440x800, 1280x720 and
  390x800, with an unassigned shift of one hour, one of four hours and an assigned one of three; both
  browsers gave the same numbers. The pencil was 6 pixels from the top and the right of every shift, on the
  line of the times. The button was 119 of the shift's 139 pixels wide and 6 from its foot. With rows of
  28 pixels the shift of four hours was `tight` and the shift of one hour `short`; with rows of 84 nothing
  was hidden but the need and mark of the shift of one hour. A click on the wide button, on a `short` block
  and on its pencil each opened the popup, the first two with the vacant seat entered. Two shifts in one
  cell and an unfolded row were looked at. No page scrolled.
- **Documents.** `MAINTAINER.md`: the customer page, the button that assigns, fitting the window and adding
  a shift. `DECISIONS.md`.
- **Replaced.** From 12:00:57, in
  [a cleaner is swapped in a seat](DEVLOG2.md#a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens):
  the small button with a picture only, before the pencil. Also replaced: the strip left free beside a shift.

#### Not done

- crapper, dryer and mutator were not run: no `.ts` file changed, and no test runs `fold.js`.
- In a column 148 pixels wide the name on the button takes two lines.
- In a window 390 pixels wide an unfolded shift is as narrow as its column, 41 pixels, as before.
- `check-rules.sh` passes all but Rule 18: this part is over 1000 lines, see question 2.

#### Questions

1. **A second shift in the same hours.** The strip beside a shift was the slot that added one. A slot under
   a block can no longer be clicked, so such a shift is added in a free hour and then moved. Is that enough?
2. **The log is over its limit.** This part holds one day. Rule 22 forbids parting the day and Rule 18 more
   than 1000 lines; the day was kept whole, as `splitting.md` says. Should a day be let go on in a new part?
3. **Still open:** question 1 of 14:45:01, on the address on the server, and the questions of 13:20:29.

### 16:41:29: the navigation is a side panel, a folded grid unfolds the present hour, and the schedule has a year

#### What changed

- **Why.** Seven changes of the schedule were asked for, with a picture of the wanted look.
- **Side panel.** The navigation left the top bar: `views/layout.html` has it as a `nav` of the class `side`
  before the top bar, for a signed-in user. `body` is a grid of two columns; in a window narrower than 56rem
  the panel is a row under the top bar. The padding of the top bar went from 7.5rem to 5rem at most.
- **Frame.** The unfolded row has a frame in the new colour `--frame`, #00a5a5 as in the picture, and so has
  the item of the navigation of the page shown, which the picture also frames.
- **The unfolded row grows.** Its shifts stand in the row itself. `unfold` in `public/scripts/fold.js` gives
  every row a height: the rows above keep theirs, the unfolded row gets what its shifts need, the rows below
  share the rest. The panel over the rows below is gone, and with it the counts of later hours inside the
  hour unfolded.
- **The present hour** is unfolded when a page opens, in every folded grid that shows it.
- **Tabs.** They stand in the middle of the line of the heading. A fourth, "Vuosi", is at the right.
- **Year.** `year` is a period in `src/domain/dates.ts`, `/year` and `/year/2026/12/01` are routes, and
  `byMonth` in `src/domain/grid.ts` counts the shifts of each month. `views/schedule/yeargrid.html` lists the
  twelve months, each a link to its month.
- **Expand all.** `views/schedule/hourgrid.html` has a tick box, "Laajenna kaikki", under the grid, at the
  right. Ticked, every shift shows and the grid scrolls inside its place. It is off when a page opens.
- **Style sheets.** The rules of a managed shift's buttons moved from `public/grid.css` to
  `public/planner.css`, to keep `grid.css` under 400 lines (Rule 13).
- **Tests.** 42, unchanged. None was written: no requirement speaks of a year, a side panel, a frame or
  "Laajenna kaikki" (Rule 25), and no test runs a browser. See question 6.
- **Checked.** All 42 tests passed, with `npm run check`. In headless Chrome 34 screens were measured at
  1920x1000, 1440x800, 1280x720 and 390x800: the four periods, a customer page, a cleaner page, the customers
  page, a cleaner's own pages and the sign-in page. Firefox, headless too, measured 29 of them and gave the
  same numbers but for 3 pixels in the width of the menus, as before. On a day at 1920x1000 the row of 16:00
  was unfolded at the start; a click on 14:00 made that row 173 pixels high, left the six rows above it at 59
  and made the five below it 36; a second click folded it; with rows of 39 pixels the rows below went to 25
  and the shifts scrolled inside their cells. The grid never scrolled but with the box ticked, and no page
  scrolled. crapper: 8.7 at most, after `shared`, `settle` and `choose` in `fold.js` were split. dryer:
  nothing. mutator: 326 changes, 238 caught, 81 missed, 7 in code no test runs. The six schemas its cut-short
  runs left in the database of the tests were dropped.
- **Documents.** `MAINTAINER.md`: tabs and periods, the year, the unfolded row, the frame, expand all, the top
  bar and the side panel. `TERMINOLOGY.md`: period, tab, top bar and navigation changed; unfold, expand all,
  side panel and frame added. `DECISIONS.md`.
- **Replaced.** From 10:23:00 and 12:00:57, in
  [a cleaner is swapped in a seat](DEVLOG2.md#a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens):
  the panel that lay over the rows below. From 2026-11-30: the navigation in the top bar.

#### Assumptions

- **Every page has the side panel,** not the schedule alone: a navigation that moved between pages would be
  harder to use.
- **Only the rows below the unfolded one shrink,** as was asked. A row near the foot of the grid has little
  to take, so its shifts scroll inside their cells.
- **No row has the frame while "Laajenna kaikki" is ticked,** though all are then shown.
- **"Laajenna kaikki" is under every grid of hours,** also on a customer page and a cleaner page.

#### Not done

- The survivors of mutator got no tests (Rules 5 and 25).
- Scrollbars inside the cells of an unfolded row were not seen: headless Chrome draws none.
- In a window narrower than 112rem the second row of the top bar holds the account and the menus alone.
- A year counts the shifts that exist: a recurrence has shifts 8 weeks ahead only.
- `check-rules.sh` passes all but Rule 18, as after 15:21:41.

#### Questions

1. **Rule 32.** The unfolded row grows and moves the rows below it, and "Laajenna kaikki" resizes the grid,
   which the rule forbids word for word. Both were built as asked. Should the rule except them?
2. **Side panel.** Is it wanted on every page, and for a cleaner too?
3. **The frame of the navigation.** The picture frames "Aikataulu". Was that meant?
4. **A row near the foot.** Should the rows above shrink too when the rows below cannot give enough?
5. **"Laajenna kaikki".** Should it be remembered from page to page, and frame every row?
6. **Requirements.** Tests wait for lines such as: "The user will be able to view the schedule by year.",
   "The navigation will stand in a panel at the left of the page.", "A folded schedule will show the shifts
   of the present hour when it opens.", "The schedule will have a choice that shows every shift."
7. **Still open:** the log's limit and a second shift in the same hours (15:21:41), the address on the
   server (14:45:01), and the questions of 13:20:29.

### 19:50:31: a year shows every one of its days

#### What changed

- **Why.** The year was asked to show all 365 days. It showed twelve months with their numbers of shifts.
- **Days.** `views/schedule/yeargrid.html` has under the name of each month a table of its days, a week a
  row, with the short names of the weekdays above. A day is a link to that day. 2028 shows 366.
- **Marks.** A day with shifts is filled, in the colour of unassigned when a shift of it is unassigned, and
  today has a ring. The number of a day's shifts stands beside it in a window of 90rem or wider and is its
  `title` in every window.
- **Code.** In `src/domain/grid.ts` the rows of a month's grid are made by `weekRows` and its columns by
  `weekdays`, both taken out of `byWeek`; `monthCell` calls `weekRows` for the shifts of its month. A month
  no longer says whether it holds today: the day does.
- **Texts.** `weekday.short` in the three files of `locales/`: "ma" to "su", "må" to "sö", "Mo" to "Su".
- **Legend.** For a year `views/schedule/browse.html` shows the mark of unassigned alone.
- **Styles.** `.days`, `.monthly` and `.busy` in `public/grid.css`. The height of a row follows the height
  of the window.
- **Tests.** 42, unchanged. None was written: no requirement speaks of a year (Rule 25), as asked in question
  6 of 16:41:29.
- **Checked.** All 42 tests passed, with `npm run check`. In headless Chrome and in headless Firefox the year
  was measured at 1920x1000, 1440x800, 1280x720, light and dark, and 390x800, with 2027 and 2028: 365 links
  of days, from 2026/01/01 to 2026/12/31, 31, 28, 31 and so on a month, 366 in 2028 with 29 in February; a
  click on a day opened that day. The two browsers gave the same sizes. At 1920x1000 and 1440x800 the year
  fitted its place; at 1280x720 and 390x800 it scrolled inside it, and no page scrolled. A day made fully
  assigned in the browser showed the fill of `.busy`. crapper: 8.7 at most, unchanged. dryer: nothing.
  mutator, on `grid.ts` alone: 45 changes, 8 caught, 37 missed, 0 in code no test runs.
- **Documents.** `MAINTAINER.md`: a year and a day of a year. `TERMINOLOGY.md`: grid. `DECISIONS.md`.
- **Replaced.** From 16:41:29, in
  [the navigation is a side panel](#164129-the-navigation-is-a-side-panel-a-folded-grid-unfolds-the-present-hour-and-the-schedule-has-a-year):
  a year of twelve months with their numbers only.

#### Assumptions

- **A day is a link with marks, not a list of shifts:** 365 cells have no room for shifts.
- **The numbers of the month stay** beside its name.
- **Days of the weeks before and after a month are left empty,** as in the month's grid.
- **A cleaner's absence is not marked in the year.**

#### Not done

- The survivors of mutator got no tests (Rules 5 and 25).
- In the data of the check every day with shifts had an unassigned one, so the fill of a fully assigned day
  was seen only on a day changed in the browser.
- Firefox was measured in its dark colours only.
- `check-rules.sh` passes all but Rule 18, as after 15:21:41.

#### Questions

1. **The number beside a day.** Is it wanted, and should a narrow window show it some other way?
2. **Absences.** Should a cleaner's year mark the days of absence?
3. **Still open:** the questions of 16:41:29.

### 20:32:11: the demo data covers the year 2026 with 15,100 customers, each with regular cleaners

#### What changed

- **Why.** Fabricated shifts through all of 2026 were asked for, at 15,000 different addresses or more, with
  regular cleaners for every customer, new and old, and with the cleaners of recurring shifts the same as
  the regular cleaners.
- **Demo data.** `seed/demo.json` has 15,100 customers, each at an address of its own, in 15,099 buildings.
  The supervisor, the 100 cleaners with their passwords and absences, and the 120 customers of before are
  kept. 480 customers with recurrences were added, 600 now, with 670 recurrences, and 14,500 customers with
  one-off shifts, 675 of them with two. Every customer has regular cleaners, 18,086 in all. The file
  is 4.8 megabytes; the one before it is in `deletion/demo-before-2026.json`.
- **Shifts.** Filled on 2026-12-01 the database has 46,372 shifts, 43,951 of them in 2026: between 3,150 and
  4,121 a month, 174 on the fullest day, and shifts on all 365 days. 54,792 assignments. No shift before
  2026-12-01 is unassigned; 147 after it are, where a regular cleaner is absent or a shift needs more
  cleaners than the customer has regular cleaners. A cleaner works 1,673 hours of the year on average.
- **Seed file.** In `src/domain/seed.ts` the regular cleaners of a customer are put in before its shifts, so
  `makeShift` gives every shift of the file its regular cleaners. A recurrence of the file no longer names
  cleaners. It may have `since`, a date from which its shifts are made, also in the past. A one-off shift has
  `date` or `in_days`, and its `cleaners` may be left out. The statement `shift.ofRecurrence` was no longer
  used and was removed.
- **Old customers.** Their recurrences, times and one-off shifts are kept, the one-off shifts with the dates
  they had on 2026-12-01. 126 of the 152 cleaners of their recurrences are still their regular cleaners; 26
  were changed for cleaners who are free every week of the year.
- **Tests.** 42, unchanged. None was written: no requirement speaks of the seed file (Rule 25). The fixture
  of the tests is unchanged and is read by the changed code.
- **Checked.** All 42 tests passed, with `npm run check`. A fresh database was filled from the file in 52
  seconds. Its numbers were the same as those the script that made the file had worked out: customers,
  addresses, shifts, assignments, unassigned shifts, recurrences, regular cleaners and shifts a month.
  Counted in the database: 0 customers without regular cleaners, 0 assigned cleaners who are not regular
  cleaners of the customer, 0 cleaners with two shifts at once, 0 assigned while absent or outside their
  cities, 0 shifts with more cleaners than needed. In headless Chrome every kind of page was opened: a day
  in 0.03 seconds, a week in 0.3, a month in 0.1, the year in 1.2, the customers page of 15,100 rows and 3.5
  megabytes in 2.5, a search in it in 0.35; no page scrolled. crapper: 8.7 at most, unchanged. dryer:
  nothing. mutator, on `seed.ts` alone: 3 changes, 1 caught, 0 missed, 2 in code no test runs.
- **Documents.** `MAINTAINER.md`: the seed file, the demo data of 2026, how long filling takes. `README.md`:
  how long the first start takes. `DECISIONS.md`.
- **Replaced.** From 2026-11-30 13:40:08: demo data dated only in days from the day the database is filled.

#### Assumptions

- **A different address is a different customer,** so 15,100 customers were made, most with one shift.
- **The firm keeps its 100 cleaners.** They cover the year with about 32 hours a week each.
- **The data is meant to be filled in December 2026.** Recurring shifts go on to 2027-01-26, the horizon.
- **Shifts are on Monday to Friday, fewer on Saturday;** only recurrences of before fall on a Sunday.
  Public holidays are not left out.
- **Unassigned shifts are only after 2026-12-01,** so that the supervisor has something to assign.
- **Streets have invented names,** thirty stems such as Satukodin and Demoasunnon with six endings. They were
  not looked up in a register of streets.
- **A name is a common first name and a common surname put together at random,** as before, so many
  customers share a name.

#### Not done

- The database of development was not touched: it shows the old data until it is made anew, as
  `MAINTAINER.md` says under "Start the demo data afresh".
- The server was not touched. Filling it will take longer than 52 seconds; how long is not known.
- The script that made the file is not in the project.
- The code that makes the past shifts of a recurrence of the seed file, `since`, is run by no test (Rules 5
  and 25): the fixture has no recurrence. It was shown to work by the filled database alone.
- Firefox was not used: no page changed.
- The year takes 1.2 seconds to open; its statement takes 0.1 of them, the rest is the grid's code.
- On the customers page 13,514 customers have no upcoming shift, and the page marks them "Avoin" as before.
- `check-rules.sh` passes all but Rule 18, as after 15:21:41.

#### Questions

1. **The script.** Should the script that made the file be kept in the project, and where? It is Python, of
   218 lines, and Rules 10 to 13 would apply to it.
2. **The customers page.** 15,100 rows open in 2.5 seconds. Should it show pages of rows, or only customers
   with upcoming shifts until a search is made?
3. **Customers without upcoming shifts.** Should they be marked "Avoin"?
4. **Absences.** The nine absences are all in December. Should cleaners have absences through the year, with
   substitutes on their shifts?
5. **Public holidays.** Should days such as 2026-12-25 have no shifts?
6. **Still open:** the questions of 19:50:31 and 16:41:29.

### 20:57:18: an hourglass turns while a page loads, a menu lies over the schedule, and unassigned keeps its colour

#### What changed

- **Why.** Three things were asked for: a turning hourglass while loading, a menu of the top bar that lies
  over the schedule and not behind it, and the colour of unassigned shifts, which was gone.
- **Hourglass.** `views/layout.html` has a `p` of the class `wait` with the new icon
  `public/icons/hourglass.svg`. `public/bar.css` shows it as a veil with the icon turning in the middle,
  half a turn at a time, a quarter of a second after loading begins. It shows when a page is left, by two
  lines in `public/scripts/menus.js`; while a page is still arriving, by the style sheet and a hidden
  `span` of the class `loaded` at the end of `body`; and while `finder.js` asks for a list. The text
  `loading`, "Ladataan", is its label in the three languages.
- **Menu.** The `z-index` of an open menu went from 1 to 3 in `bar.css`. The head of a grid has 1, as the
  menu had, and came later in the page, so it was drawn over the menu.
- **Colour.** In `public/grid.css` the rule of `.ended` now stands before the rule of `.open`, so a shift that
  is both has the colour of unassigned. The cause: the rules weigh the same, and the later one won. It
  showed now because the new demo data has unassigned shifts on the present day, which end during the day.
  Before 2026-12-01 20:32:11 an ended shift was seldom unassigned.
- **Tests.** 42, unchanged. None was written: no requirement speaks of these (Rule 25), and no test runs a
  browser.
- **Checked.** All 42 tests passed, with `npm run check`. In headless Chrome and headless Firefox, on the
  database of 15,100 customers: the three buttons of an open menu were the topmost thing at their middle,
  at 1920x1000 and 1000x560, where the menu reaches over the head of the grid; a shift both ended and
  unassigned had the fill of unassigned, an ended assigned one stayed grey, in light and dark; after a click
  on "Vuosi" the page left showed the hourglass for a second, turned half round, until the year came; a
  page that came within a quarter of a second showed none; the customers page showed it while its 15,100
  rows arrived and not after; no page scrolled. crapper: 8.7 at most, unchanged. dryer: nothing. mutator
  was not run: no file of `src/` changed.
- **Documents.** `MAINTAINER.md`: the hourglass, the menus, `menus.js`. `TERMINOLOGY.md`: hourglass.
  `DECISIONS.md`.
- **Replaced.** From 2026-11-30 18:19:07: every ended shift grey.

#### Assumptions

- **"While loading" is from leaving a page until the next has arrived,** and the search of a list.
- **An ended unassigned shift looks as an upcoming one does;** its `title` still says "Päättynyt".
- **The hourglass does not stop the user** from clicking elsewhere.

#### Not done

- The hourglass is not seen under an open popup, which lies above everything.
- If the user stops a page from loading, the hourglass stays on the page left until that page is loaded anew.
- During a search the hourglass was seen in Firefox only; in Chrome the list came before the quarter of a
  second had passed.
- The script of the hourglass is in `menus.js`, whose name does not say so.
- `check-rules.sh` passes all but Rule 18, as after 15:21:41.

#### Questions

1. **The scripts' folder.** `public/scripts/` is full, so the hourglass went into `menus.js`. Should that file
   be renamed, such as `page.js`, or the scripts be put in two folders?
2. **An ended unassigned shift.** Should it look different from an upcoming unassigned one?
3. **Still open:** the questions of 20:32:11, 19:50:31 and 16:41:29.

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
    [this part](#2026-12-01).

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

### 01:02:40: a day of over 1000 lines is split between two parts of the log

#### What changed

- **Why.** Rule 22 was amended: a day may be broken up when the day itself takes up over 1000 lines. Part 2
  held the one day 2026-12-01 in 1,293 lines, against Rule 18.
- **The log.** The last five sections of 2026-12-01, from 15:21:41 to 20:57:18, were moved unchanged from part
  2 to the start of this part, under a heading of that day. Part 2 now has 987 lines and ends with the section
  of 14:45:01. Both parts list the day, and their first lines say where it begins and where it ends.
- **Links.** 15 links of `DECISIONS.md` to the moved sections now lead to this part. In the moved sections,
  two links to a section that stayed lead to part 2. The link of question 20 of 00:14:10 leads to this part.
- **`check-rules.sh`.** A day may stand in two parts when it has over 1000 lines in all; a shorter day in two
  parts fails, as does a day twice in one part.
- **Tests.** 298, unchanged; none was run, since no code of the program changed.
- **Checked.** `check-rules.sh` passes every check, Rule 18 included. No link to a moved section is left that
  names part 2.
- **Documents.** `TERMINOLOGY.md`: day. `.claude/skills/devlog/references/splitting.md`: how a day that is too
  long is split. `DECISIONS.md`.
- **Answers.** Of the questions of 00:14:10, in
  [drafts of requirements, tests in a browser](#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations):
  a day of over 1000 lines may be parted, at a section (1).
- **Rules.** Rule 22, as amended.

#### How the request was read

- **The direction.** The request named a move from part 3 into part 2. It was read the other way round, from
  part 2 into part 3: part 2 was the part over the limit, and anything moved into it would break Rule 18 more.

#### Not done

- The sections of earlier days were not read again; only their place and the links changed.

#### Questions

1. **The direction of the move.** Was the move from part 2 into part 3 what was meant?

### 01:30:43: accessibility is tested, and what fails is listed in a change guide

#### What changed

- **Why.** The interface had never been checked against `.github/ACCESSIBILITY.md` (WCAG 2.2, levels A and AA),
  and `TESTS.md` had no accessibility test. An audit was asked for that changes no source code.
- **The program.** Unchanged: no file of `src/`, `views/`, `public/`, `locales/`, `sql/` or `config/` was edited.
- **`tests/accessibility/markup.test.ts`.** Tests 285 to 296 read the HTML of every page that links lead to,
  signed out, as a cleaner and as the supervisor: title, language, one `main`, one `h1`, levels of heading,
  `tabindex`, `id`, `scope` of `th`, `lang` of the buttons of the languages, `autocomplete` of signing in, no lock
  of orientation in a style sheet, and the length of a session.
- **`tests/accessibility/drawn.test.ts`.** Tests 297 to 314 open 17 pages in a headless Chrome: names of images,
  links, buttons, fields and popups in the accessibility tree, contrast of text in both themes, edges of fields,
  size of targets, focus shown and not hidden, nothing clickable without a control, label in name,
  `aria-expanded` of the buttons that unfold a row, no sideways scroll at 320 px, no cut text at twice the size,
  and no cut text with wider spacing.
- **`tests/support/audit.js`.** New: the probes of those tests, `faint`, `pale`, `cramped`, `unmarked`, `covered`,
  `mouseOnly`, `mislabelled`, `spilling`, `sideways`, `cut`, `spaced` and `room`.
- **`tests/support/browser.ts`.** A tab loads `audit.js` beside `probes.js`, and `tab.parts()` gives the role and
  the name of each part of Chrome's accessibility tree.
- **`tests/support/setup.json`.** `audit`: the pages, roles, sizes and words of the accessibility tests; the key
  `Tab`.
- **`package.json`.** The two files are in `test` and `coverage`, before `tests/rules.test.ts`.
- **Todo tests.** Five tests fail on the program as it is and start with `context.todo()`, so the run reports
  them under `todo` and does not fail: 296 (a session lasts 12 hours, under the 20 that 2.2.1 exempts), 302 (a
  popup has no name), 303 (links on an unassigned shift, 4.15:1 in the light theme), 306 (the days of the year
  grid, 16 by 18 px, and the pencil, 26 by 22 px) and 314 (a low block cuts its text with wider spacing).
- **`.github/a11y_change_guide.md`.** New: 15 changes, each with what was found, where and what to change; four
  changes that wait for a decision; one fault found on the way; what a person reviews; and a table of all 55
  items of the checklist with their tests and their state.
- **A fault found on the way.** On the customer page at 1440 by 900 px the tick box "Laajenna kaikki" lies under
  the box of the next heading, and a click on it lands on the heading. It was not mended, and is in the guide.
- **Tests.** 328, up from 298: Tests 285 to 314 are new, and the tests of the rules, 285 to 298 before, are now
  315 to 328.
- **Checked.** `npm run check` passes. `npm test`: 328 tests, 323 pass, 5 todo, none fails. Each of the 25 new
  tests that pass was seen to fail with a view, a style sheet or a script broken on purpose, and every file was
  restored; `git status` shows no file of the program. `check-rules.sh` passes. No schema was left in the
  database of the tests.
- **Documents.** `TESTS.md`: Tests 285 to 314, the category of accessibility, and the numbers of 315 to 328.
  `MAINTAINER.md`: the two test files, `audit.js`, accessibility tests, todo tests, the change guide, and the
  numbers of four tests of the rules. `AGENTS.md`: Test 317. `TERMINOLOGY.md`: probe, accessibility tree,
  accessibility test, todo test, change guide. `DECISIONS.md`.

#### How the request was read

- **Source code.** Read as the program. The tests, what the tests share, the test commands of `package.json` and
  the documents were changed.
- **The checklist.** No box of `ACCESSIBILITY.md` was ticked: only one item can be checked by a test alone, and
  the file says that a person checks the rest.
- **Rule 25.** An accessibility test covers no requirement and catches no earlier bug. It was written all the
  same: `TESTS.md` keeps a category for such tests, and they were asked for. Each names its success criterion.

#### Obstacles met, and how they were solved

- **Colours that the probe could not read.** `faint` first read only colours written as `rgb()`. Chrome gives a
  fill made by `color-mix` as `color(srgb ...)`, so text on a block was measured against the page behind it, and
  Test 303 passed wrongly. Both notations are read now, and the failure of Test 303 appeared.
- **A test stricter than its criterion.** The test of 2.4.11 first failed when the middle of a focused control
  lay under anything. That caught slots partly under a block, and the tick box under the transparent box of a
  heading; neither is "entirely hidden". Test 308 now asks for the middle and the four corners under filled
  content, and passes; both findings are in the guide, for review.
- **A page that refuses added styles.** The wider spacing of Test 314 was first added as a `style` element, and
  the test could not fail: a heading made too low on purpose was not cut. As a constructed style sheet the
  spacing takes hold, and the test fails on the low block. Why the `style` element had no effect was not looked
  into.
- **A name from a title.** A slot without its `aria-label` still had a name in the accessibility tree, so Test 299
  was seen to fail on the button of signing out instead.

#### Not done

- No person reviewed anything: no screen reader, no keyboard walk, no look at a page by eye, no phone, no
  browser but Chrome. The guide lists these checks.
- Only the popup of a shift is opened by a test; the four other popups were read in the views.
- Sizes of targets in a window 320 or 640 px wide were measured once and are in the guide, without a test.
- The fault of the tick box "Laajenna kaikki" has no test and was not mended.
- crapper, dryer and mutator were not run: no code of the program changed.
- The `coverage` command was not run.
- `TESTS.md`, `MAINTAINER.md` and `AGENTS.md` still speak of a file of draft requirements and of "Draft N", though
  no such file is in `documentation/` any more and the requirements now number 321. This was left as it is.

#### Questions

1. **The length of a session.** 12 hours now, without a warning. Is 20 hours acceptable, or should a warning with
   a way to go on be built? Proposal: 20 hours, as the smaller change.
2. **The clock.** Is a clock that changes every second essential, in the sense of 2.2.2? Proposal: show hours and
   minutes only.
3. **Low windows.** At 320 by 256 px the top bar and the side panel leave `main` 32 px. May they scroll away with
   the page in a low window, against Requirements 40 and 271 as written? Proposal: yes, under a height to be set.
4. **Ticking the checklist.** Should the items that cannot apply (no audio or video, no motion, no help) and
   3.1.1 be ticked without a person's review? Proposal: yes, with the reason the guide gives.
5. **Todo tests.** Is a test that fails on a known fault, marked todo, wanted in the run, or should such tests be
   left out until the fault is mended? Proposal: keep them; they guard the mend.
6. **Rule 25.** Should the rule name success criteria beside requirements and regressions, as a purpose of a test?
7. **The tick box "Laajenna kaikki".** Should the overlap be mended and a regression test written?
8. **Drafts.** Should the tests that cite "Draft N" cite "Req. N" now, and the mentions of the file of drafts be
   taken out of `AGENTS.md` and `MAINTAINER.md`?
9. **The place of the guide.** It was put in `.github/`, beside the checklist, as `documentation/` is full under
   Rule 14. Is that the place meant?
