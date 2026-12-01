# Development log, part 2

Part 2 of the development log. It follows [part 1](DEVLOG1.md) and goes on in [part 3](DEVLOG3.md). The decisions
made in the log are listed in [DECISIONS.md](../DECISIONS.md).

- [2026-12-01](#2026-12-01)

## 2026-12-01

### 00:21:45: a shift is added by a slot of the week, removing asks first, and the lists are narrowed to a city

#### What changed

- **Why.** Seven changes were wanted: a question before anything is removed; a button for the actions of a
  shift, where there was a word with an arrow; a shift added by clicking a slot of the schedule, with no page of
  its own; only available cleaners offered for a shift; a week that always shows 06:00 to 18:00; a note behind
  a button "Add note", shown as a label once saved; and a menu of cities beside the search of the lists.
- **Removing asks first.** New: `views/forms/sure.html`. It draws every button that removes, and a `dialog`
  with the attribute `popover` that asks, with "Kyllä" and "Ei". The browser opens it; no script is used. It
  serves the customer, the cleaner, a shift, a recurrence and an absence. In `src/template.ts` a view can be
  told what it is about, as in `{{view sure customer}}`. The texts of the buttons moved to the group `remove`,
  the questions are in `sure`, the answers in `confirm`.
- **The actions of a shift.** The `summary` of `views/schedule/tending.html`, and that of the note, is drawn
  as a button, `.button` in `public/style.css`.
- **A shift is added by a slot.** On the customer page every slot of the week holds a button, in
  `views/schedule/hourgrid.html`. It opens `views/forms/newshift.html`, a `dialog` above the page. New:
  `public/slots.js`, which writes the day and the hour of the slot into the form. One form adds both kinds:
  `addShift` in `src/handlers/shifts.ts` makes a one-off shift, or a recurrence when "Toistuu viikoittain" is
  ticked, on the weekday of the day chosen and from that day on. The route is `/customers/:id/shifts`. The
  routes and the pages for a new shift and a new recurrence are gone, with `newShift`, `newRecurrence`,
  `addRecurringShift` and `parseRecurrence`; `parseRepeat` in `src/domain/parse.ts` is new.
  `views/forms/recurrenceform.html` was moved to `deletion/`. A form that cannot be right gives the customer
  page again with an error, from `customerView` in `src/handlers/customers.ts`.
- **Available cleaners.** The menu of a shift already held only free cleaners, by the statement `shift.free`.
  It is now labelled "Vapaa siivooja", and reads "Ei vapaita siivoojia." when nobody is free.
- **The hours of a week.** `hoursOf` in `src/domain/grid.ts` always gives a week the hours from `weekFirstHour`
  to `weekLastHour`, two new settings, 6 and 18, and an hour outside them only when a shift begins there. A week
  without shifts shows its empty grid. A day is as before.
- **The note.** `views/forms/notesform.html` shows a saved note as text under "Muistiinpano", and the field
  only after the button "Lisää muistiinpano" or "Muokkaa muistiinpanoa" is pressed.
- **Cities in the lists.** `views/pages/finder.html` has a menu of cities with "Kaikki" first. `listPage` in
  `src/handlers/outcomes.ts` offers the cities of the rows, by `citiesOf` in `src/domain/listing.ts`, and
  keeps the rows of the one chosen. A customer's city is read from the address, by `cityOf`. A cleaner got a
  city of their own: the table `cleaner_home`, the statement `cleaner.home`, a field in
  `views/forms/cleanerform.html`, a column in the list and a line on the cleaner page. `seed/demo.json` gives
  each of its 100 cleaners one of the customers' cities, drawn at random.
- **Tests.** 41, as before. Tests 19, 20 and 21 send the form of the customer page, the last two with
  `repeat`. The fixture and the inputs of the tests give each cleaner a city.
- **Checked.** Tests 19 to 21 were changed first; all tests that fill the database then failed on the city
  that the code did not know, and all 41 passed once the code was written. With the route
  `/customers/:id/shifts` taken out, Tests 19, 20 and 21 failed; with `addShift` always making a one-off shift,
  Tests 20 and 21; both were undone. `npm run check` and `check-rules.sh` passed. crapper's highest score is
  8.7; dryer found nothing. Of 286 changes of the code by mutator the tests noticed 143 and missed
  138, and 5 were in code that no test runs. By hand: a week without shifts gave 13 hours,
  06 to 18; one with a shift from 08:00 to 20:00 the same; one with shifts beginning 05:30 and 19:15 gave 05 to
  19; a day with shifts from 08:30 to 16:30 gave 08 to 16. In the fixture the menu of each customer's first
  shift offered exactly the free cleaners: neither the one assigned, nor the one with an overlapping shift, nor
  the absent one. A second copy of the program on port 8318 was driven in Chrome through 32 pages at widths of
  1920, 1440 and 390: no page was higher or wider than its window; "Espoo" in the menu gave 22 customers
  without a new page, and with "katu" searched and the address heading chosen 5, the address keeping all
  three; "Vantaa" gave 18 cleaners; every week had 13 rows, 06:00 to 18:00, as the supervisor, as a cleaner
  and in an empty week of 2027; a click on Thursday 14:00 opened the form with 03.12.2026 and 14:00 and the
  end in use; saved with 16:00 it gave a third shift in that week; Friday 07:00 with the box ticked gave a
  recurring shift and a second row of recurrences; an end before the start gave "Tarkista tiedot ja yritä
  uudelleen."; the menus of three shifts offered 83, 91 and 79 of the 100 cleaners; the button of a shift's
  removal opened "Haluatko varmasti poistaa tämän työvuoron?" with "Ei" in use; "Ei" left 4 shifts, "Kyllä"
  left 3; the questions of a recurrence and of the customer opened too, the last in the dark theme; a customer
  without a note showed "Lisää muistiinpano", then the field, and after saving the text under "Muistiinpano"
  with "Muokkaa muistiinpanoa", its angle brackets as typed.
- **Documents.** `DEVLOG2.md` is new, since part 1 had 986 lines; part 1 names it. `TESTS.md`: the lines of
  Tests 13 to 26, and what Tests 19 and 20 expect. `TERMINOLOGY.md`: location, slot and free are new; "notes"
  became "note"; city, customer page and cleaner page were changed. `MAINTAINER.md`: adding a shift, the hours,
  the city of the lists, the note, removing, the view with a second word, the settings and the three scripts.
  `README.md`. `AGENTS.md`: three scripts run in the browser. `DECISIONS.md`.
- **Answers.** None of the open questions was answered: those of 23:40:54, in
  [lists are searched while typing](DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes),
  and questions 1, 2, 3 and 5 of 22:22:55, in
  [the lists are searched and sorted](DEVLOG1.md#222255-the-lists-are-searched-and-sorted-a-cleaners-page-shows-their-week-and-the-month-is-compact),
  stay open. Of the first, question 3 on "customer since" and question 5 on the table of recurrences were not
  touched by this change.
- **Replaced.** Of 23:40:54, in
  [lists are searched while typing](DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes):
  the field of the notes that always showed; the `summary` of a shift as a word with an arrow; two scripts in
  the browser. Of 13:40:08, in
  [the first version of the demo runs and is tested](DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested):
  the pages for a new one-off shift and a new recurrence. Of 20:53:18, in
  [the schedule is a grid](DEVLOG1.md#205318-the-schedule-is-a-grid-customers-have-a-page-of-their-own-and-no-page-scrolls):
  the hours of a week from its first beginning to its last end.

#### Assumptions

- **The question is a part of the page, not a window of the browser,** so that it reads "Kyllä" and "Ei" in
  the language of the page. Escape, or a click beside it, counts as "Ei". Replacing a cleaner does not ask.
- **Slots are clicked on the customer page only.** On the schedule a slot belongs to no customer. A slot in the
  past can be clicked too.
- **The form of a slot asks the end,** which a slot does not give, and lets the day and the start be changed.
  It needs 1 cleaner unless told otherwise.
- **One form adds both kinds of shift.** A recurrence takes its weekday and its first day from the day chosen.
- **Changing a shift keeps its page;** only adding was named. See question 3.
- **"06:00 - 18:00" was read as the rows 06:00 to 18:00,** 13 rows, the last for the hour that begins at 18:00.
  It holds for every week: the schedule, a customer page and a cleaner page. A day was left as it was. See
  question 2.
- **A shift beginning before 06:00 or after 18:59 adds its hour,** so that no shift is hidden.
- **"Persons from a certain city" was read as customers and cleaners both,** so a cleaner got a city, which
  the data did not have. See question 1.
- **The cities of the demo cleaners are drawn at random** from those of the demo customers.
- **The headings still sort;** the menu of cities came beside them, not in their place.
- **A note is headed "Muistiinpano" only when there is one.** While it is changed, the field stands in its
  place. The word is now "note"; the names in the code and the database keep `notes`.
- **The texts** are "Sijainti" and "Kaikki" for the menu, "Paikkakunta" for a cleaner's city, "Vapaa siivooja",
  "Toistuu viikoittain", "Peruuta" and "Lisää työvuoro napsauttamalla aikataulun ruutua.", with Swedish and
  English beside them in `locales/`.

#### Not done

- No test checks the question, the button, the slots, the hours, the note or the cities: no requirement covers
  them (Rule 25). No test runs `public/slots.js`.
- The changes that mutator's run missed are mostly in the schedule, the lists and the checks of the forms. No
  test was written for them, since none would cover a requirement (Rules 5 and 25).
- The cleaners of a database made before this change have no city until each is changed or the demo data is
  started afresh. A server that starts afresh needs the new `seed/demo.json` copied to it first.
- `popover` needs a browser from 2024 or later. Only Chrome on Windows was tried, with Node.js 26; not Firefox,
  Safari, Node.js 22 or the server.
- A week has 91 slots, each a stop for the Tab key. The keyboard alone was not tried, and the accessibility
  checklist was not gone through.
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **A cleaner's city.** Is a city of their own for each cleaner what was meant, entered with the cleaner?
   The other reading was a menu on the customers page only. Proposal: keep the city.
2. **The last hour.** Should the week end with the row 18:00, as now, or with the row 17:00, so that the grid
   ends at 18:00? It is one setting, `weekLastHour`. And should a day show 06:00 to 18:00 as well?
3. **Changing a shift.** Should it open above the schedule too, in place of its page? Proposal: yes, with the
   same form.
4. **Available cleaners.** The menu already left out a cleaner with an overlapping shift, an absent one and
   one already assigned. Was a cleaner seen in it who should not have been? Then which, and for which shift?
5. **Slots of the schedule.** Should a slot of the schedule of all customers add a shift as well, with a menu
   of customers in its form? Proposal: no.

### 01:03:58: shifts and absences are added by click and drag, a shift is changed in a popup, and a cleaner has cities

#### What changed

- **Why.** Seven changes were wanted: an absence added by click and drag on a month, in place of two fields;
  cities for cleaners too, since a cleaner does not work in every city; "Muokkaa" in place of "Toiminnot" on a
  shift, with its settings in a popup; a blue "Tallenna" beside "Peruuta"; menus of the top bar that close on a
  click elsewhere; a shift added at once by clicking a slot or dragging over slots; and the recurring shifts at
  the left of the week, with a way to change them.
- **Absences on a calendar.** `views/forms/absenceform.html` is now the grid of a month, with every free day a
  form of its own and every absent day marked. `absenceView` in `src/handlers/cleaners.ts` makes its model
  with `scheduleOf`, which takes the absences as `off`; `dayCell` in `src/domain/grid.ts` marks the days. The
  route `/cleaners/:id/absences/new/month/:year/:month/:day` shows another month. After an absence is added
  the month is shown again. New statement: `absence.spans`.
- **Picking by click and drag.** `public/slots.js` was written anew: a press on a button of the class `slot`,
  a move over others of the same `data-lane` and a release send the form of the first with the end of the
  last. A click alone needs no script: the button sends its own form.
- **Cities of a cleaner.** The table `cleaner_city` and the view `cleaner_cities` took the place of
  `cleaner_home`; `cleaner.leave` and `cleaner.serve` that of `cleaner.home`. `Person` in
  `src/domain/roster.ts` has `cities`. `views/forms/cleanerform.html` has a box for each city of the customers,
  listed by `cleanerForm`, with the new statement `customer.addresses`. `citiesOf` and the new `within` in
  `src/domain/listing.ts` read `cities` from every row. `seed/demo.json` gives each cleaner one to four
  cities, the fixture one or two.
- **A shift's popup.** `views/schedule/tending.html` has the button "Muokkaa" and a `dialog` with
  `views/forms/shiftform.html`, the form to assign and the button to remove. The page for changing a shift and
  its route are gone. `changing` in `src/handlers/shifts.ts` answers the forms of a shift and of a recurrence:
  one that cannot be right gives the customer page with an error. `customerView` takes the customer's number.
- **Adding a shift.** Every slot of `views/schedule/hourgrid.html` is a form with its day, its hour and the
  next hour. `addShift` adds a one-off shift only. `views/forms/newshift.html` was moved to `deletion/`. A
  recurrence now begins in the popup of a one-off shift: `repeatShift` in `src/domain/roster.ts`, with the new
  statement `shift.adopt`.
- **Recurrences.** `views/pages/customer.html` lists them at the left of the week, `.planner` in
  `public/grid.css`, and the page is as wide as the schedule. New: `views/forms/repeatform.html`, the route
  `/recurrences/:id/edit`, `changeRule`, `parseRule` in `src/domain/parse.ts`, `changeRecurrence` in
  `src/domain/roster.ts`, and the statements `recurrence.change`, `recurrence.retime`, `recurrence.trim` and
  `recurrence.rewind`.
- **Blue "Tallenna".** The class `primary` in `public/style.css`, on the two forms that have "Peruuta".
- **Menus.** New: `public/menus.js`, loaded by `views/layout.html` on every page.
- **Texts.** `shift.change` is "Muokkaa", "Redigera" and "Edit". New: `shift.changing`, `recurrence.change`,
  `recurrence.none`, `recurrence.ends`, `absence.hint`, `absence.back`, `absence.mark`. Removed:
  `title.shiftform`, `recurrence.weekday`.
- **Tests.** 41, as before. Tests 20 and 21 make a shift weekly through its form of changes; Test 22 sends
  that form from the customer page.
- **Checked.** The tests and the fixture were changed first: 34 tests failed, and all 41 passed once the code
  was written. With the route `/shifts/:id/edit` taken out, Tests 20, 21 and 22 failed; with "weekly" turned
  round, Tests 20 and 21; with the shift not taken into its recurrence, Test 20; with the change not stored,
  Test 22; each was undone. `npm run check` and `check-rules.sh` passed. crapper first gave `dayCell` 10.5;
  `covered` was split from it, and the highest score is 8.7. dryer found nothing. Of 296 changes of the
  code by mutator the tests noticed 147 and missed 144, and 5 were in code that no
  test runs. By hand, on the fixture: absent days of a month were marked, also across its end; the slot of
  23:00 got no next hour; a recurrence's form with an end before its start gave 422; with a last day of
  16.12.2026 its three shifts up to then got the new times and the later ones were gone; with the last day
  taken away they came back up to the horizon; "repeat" on a shift already recurring made no second
  recurrence; a cleaner's form took two cities once each and refused one of 201 letters; "Vantaa" kept the one
  cleaner who works there. A second copy on port 8318 was driven in Chrome through 58 pages at widths of 1920,
  1440 and 390, and no page was higher or wider than its window. There: a click on Thursday 14:00 gave an
  unassigned shift 14:00–15:00 needing 1; a drag from Friday 10:00 to 11:00 gave 10:00–12:00, and one from
  Saturday 13:00 up to 11:00 gave 11:00–14:00; "Muokkaa" opened the popup with a blue "Tallenna" and a white
  "Peruuta", dark blue on light and light blue on dark; the question before removing opened above the popup,
  "Ei" closed the question only, "Kyllä" removed the shift; an end of 06:00 gave "Tarkista tiedot ja yritä
  uudelleen."; the box "Toistuu viikoittain" gave a recurring shift on Thursdays up to the horizon and a new
  entry at the left; an open menu closed on a click on the heading; "Kerava" kept 30 of the 100 cleaners; a
  click on 3.12. and drags over 9.–17.12., backwards, and over 4.–5.1.2027 gave three absences, marked in the
  calendar and listed on the cleaner page.
- **Documents.** `TESTS.md`: the lines of Tests 13 to 22, and what Tests 19, 20 and 22 expect.
  `TERMINOLOGY.md`: popup and calendar are new, city was changed. `MAINTAINER.md`: adding and changing a
  shift, picking by click and drag, recurrences, the cities of a cleaner, the calendar of absences, the menus
  and the four scripts. `README.md`. `AGENTS.md`: four scripts. `DECISIONS.md`.
- **Answers.** Of the questions of 00:21:45, in
  [a shift is added by a slot of the week](#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city):
  a cleaner has cities of their own, and more than one (1); changing a shift opens above the schedule (3).
  Questions 2, 4 and 5 stay open, as do the earlier ones named there.
- **Replaced.** Of 00:21:45, in
  [a shift is added by a slot of the week](#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city):
  the form above the page that a slot opened; the box for a weekly shift in that form; the `details` of a
  shift labelled "Toiminnot"; one city for a cleaner; the table of recurrences below the week; three scripts.
  Of 13:40:08, in
  [the first version of the demo runs and is tested](DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested):
  the page for changing a shift, and the two fields for the dates of an absence.

#### Assumptions

- **The calendar is the page of a new absence,** reached from the cleaner page as before. An absence is added
  as soon as the button is let go, like a shift, and the month stays on the screen.
- **A drag stays within the month shown;** a longer absence is added month by month. An absent day cannot be
  picked again; a drag across one takes it in.
- **"A cleaner won't work all cities" was read as several cities for each cleaner,** ticked among the cities
  of the customers. A cleaner may have none.
- **The cities do not limit assigning.** Requirements 20 and 21 name what keeps a cleaner from a shift, and a
  city is not among them. See question 1.
- **A click on a slot adds one hour;** a drag stays within one day. The row of 23:00, shown only when a shift
  begins then, has no slot, since a shift cannot end after midnight.
- **A recurring shift begins as a one-off shift,** made weekly in its popup, since adding has no form any
  more. See question 3.
- **The popup of a shift holds everything that the opened shift held:** changing, assigning and removing.
- **Changing a recurrence** changes its times, cleaners needed and last day, not its weekday. Shifts that have
  begun or ended keep their times. A shift once removed from it comes back only if it lay after its last shift.
- **"Tallenna" is blue only where "Peruuta" stands beside it,** as the wish was worded: in the two popups.
- **The recurrences are "at the left" in a wide window,** and above the week in one narrower than 60rem. The
  customer page was made as wide as the schedule, so that the week keeps its width.
- **Swedish "Redigera" and English "Edit"** took the place of "Ändra" and "Change" on a shift and a recurrence
  only; "Ändra kund" and "Ändra städare" were left.

#### Not done

- No test checks the calendar, the dragging, the popup, the cities, the change of a recurrence, the blue
  button or the menus: no requirement covers them (Rule 25). No test runs the four scripts.
- The changes that mutator's run missed are mostly in the schedule, the lists and the checks of the forms; no
  test was written for them (Rules 5 and 25).
- Dragging was tried with pointer events made by a script in Chrome, not with a hand on a mouse or a finger. By
  touch a drag scrolls the page; a tap adds one hour or one day.
- Changing the time of a shift or a recurrence does not look at the other shifts of its cleaners, as before.
- A database made before this change keeps an unused table `cleaner_home`, and its cleaners have no cities until
  each is changed or the demo data is started afresh. A server that starts afresh needs the new
  `seed/demo.json` copied to it first.
- Only Chrome on Windows was tried, with Node.js 26. The keyboard alone was not tried, and the accessibility
  checklist was not gone through.
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **Cities and assigning.** Should the menu of a shift offer only the cleaners who work in the customer's
   city? It would be a third ground beside an overlapping shift and an absence, and would need a requirement.
   Proposal: yes, once the requirement is written.
2. **Where the calendar is.** Should the calendar of absences stand on the cleaner page itself, in place of a
   page of its own? And should a drag be able to cross the end of a month?
3. **A weekly shift.** Is ticking "Toistuu viikoittain" in the popup of a shift the wanted way to begin one?
   The other way would be a button "Lisää toistuva työvuoro" beside the recurrences.
4. **Changing a recurrence.** Should its weekday be changeable too? And should the change ask "this and the
   following" or "all", as calendars do? Now it changes every shift that has not begun.
5. **Blue everywhere.** Should every "Tallenna" be blue, also where no "Peruuta" stands beside it?

### 01:05:11: one run of the tests failed once and not again

#### What changed

- **Checked.** Right after the documents of 01:03:58 were written, one run of `npm test` gave 40 tests passed and
  1 failed. Which test it was, was not kept. Twelve runs after it passed all 41, with no file changed in
  between, and `check-rules.sh` passed.

#### Not done

- The cause was not found, and the failure could not be made to happen again. If a run fails this way again,
  its output names the test.

### 09:25:27: a popup blocks its page, cleaners are assigned only in their cities, and lists stand beside the week

#### What changed

- **Why.** Seven things were wanted: a cross at the top right of every popup; a page that cannot be used
  behind an open popup, where a click had added a shift; the recurrences as a table with a line for each; the
  city on the shifts of the schedule; cities for the cleaners of the database in use, which had none; no
  assigning of a cleaner outside their cities; and the absences at the right of the week.
- **Popups.** The three kinds of popup, in `views/schedule/tending.html`, `views/forms/repeatform.html` and
  `views/forms/sure.html`, are a `dialog` without the attribute `popover`, opened as a modal one by a button
  with `commandfor` and `command="show-modal"`, and closed by one with `command="close"`. Each ends with a
  button of the class `shut`, the cross, with the new text `form.close`. `closedby="any"` keeps Escape and a
  click beside the popup. The styles of `dialog` and `.shut` are in `public/style.css`.
- **Older browsers.** `public/menus.js` got a second listener that opens and closes a popup when the browser
  does not know `commandfor`.
- **Assigning within the cities.** `shift.free` in `sql/queries/shifts.sql` keeps only cleaners with the
  customer's city in `cleaner_city`; `assignment.blocked` gives the reason `city` for the others. Both take
  `:city`. `assign` in `src/domain/roster.ts` takes the settings, reads the address with the new statement
  `shift.address` and finds the city with `cityOf`; `customerView` does the same for the page. New text:
  `refused.city`.
- **Cities for the demo data.** In `seed/demo.json` every cleaner now has the cities of the customers they are
  assigned to, one to six; 83 of the 100 had an assignment outside the cities drawn before. In the fixture
  the first cleaner got Vantaa.
- **Cities for a database in use.** `settle` in `src/domain/seed.ts` gives every seeded cleaner the cities of
  the file when no cleaner has one, with the new statements `cleaner.placed` and `cleaner.settle`. `plant`
  calls it for a database in use, and for a fresh one between the cleaners and the customers, so both get
  their cities the same way.
- **Recurrences.** `views/pages/customer.html` lists them in the table `#recurrences`: weekday, time, last
  day, and the two buttons. The text `recurrence.weekday` is back; `recurrence.open` was removed.
- **Absences.** `views/pages/cleaner.html` has them in an `aside` of `.planner.right`, and the cleaner page is
  `wide` in `views/layout.html`.
- **Beside the week.** `.planner` in `public/grid.css` has one column below 84rem and two from there on, the
  `aside` as wide as its table; a grid inside it may be as narrow as 46rem.
- **City on a shift.** `gridOf` in `src/domain/grid.ts` parts the address of every shift with `located`, not
  only on a day, and `views/schedule/chip.html` shows the city in `.city` under the address.
- **Tests.** 41, as before, and none changed.
- **Checked.** With the rule in place and the fixture as it was, Test 15 failed: its cleaner did not work in
  Vantaa. After the fixture was changed all 41 passed. With `settle` taken out of `plant`, Tests 7, 15, 16, 17
  and 36 failed; it was put back. `npm run check` and `check-rules.sh` passed. crapper gave the first `settle`
  30, since no test ran it; after `plant` was made to use it for a fresh database too, the highest score is
  8.7. dryer found nothing. Of 299 changes of the code by mutator the tests noticed 147 and missed
  147, and 5 were in code that no test runs. By hand, on the fixture: a shift in Vantaa
  offered the first cleaner and not the second, who works in Espoo only; sending the second was answered with
  409 and the text of `refused.city`, and the shift stayed unassigned. A copy of the database in use, which had
  no city for any of its 100 cleaners, had 204 after one start, and the same after a second; a fresh database
  got the same 204, and as many assignments as before the rule, 72 on one-off shifts and 1237 on recurring
  ones. A second copy of the program on port 8318 was driven in Chrome through 26 pages at widths of 1920,
  1440, 1280 and 390, and no page was higher or wider than its window. There, with real clicks of the mouse:
  with the popup of a shift open, a click on a slot behind it added no shift and closed the popup; the cross,
  "Peruuta" and Escape each closed it; the question before removing opened above it, and its cross closed the
  question only; the menu of a shift in Espoo offered 31 of the 100 cleaners. The recurrences stood at the
  left at 1920 and 1440 and above the week at 1280 and 390; the absences at the right at 1920 and 1440. For
  the older browsers the buttons were turned into elements the browser does not act on, and `menus.js` then
  opened, closed and stacked the popups the same way.
- **Documents.** `MAINTAINER.md`: a new section "Popups", the city on a shift and in assigning, the lists
  beside the week, and a database from before cities. `TERMINOLOGY.md`: blocked and popup were changed.
  `README.md`. `DECISIONS.md`, where five decisions of 01:03:58 also got the link they lacked.
- **Answers.** Of the questions of 01:03:58, in
  [shifts and absences are added by click and drag](#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities):
  the menu of a shift offers only the cleaners who work in the customer's city (1). Questions 2 to 5 stay open.
- **Replaced.** Of 01:03:58, in
  [shifts and absences are added by click and drag](#010358-shifts-and-absences-are-added-by-click-and-drag-a-shift-is-changed-in-a-popup-and-a-cleaner-has-cities):
  cities that did not limit assigning; a tile for each recurrence; the absences above the week; and the
  statement under Not done that a database in use gets cities only when started afresh. Of 00:21:45, in
  [a shift is added by a slot of the week](#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city):
  a `dialog` with the attribute `popover`.

#### Assumptions

- **"All pop-ups" was read as the popup of a shift, the popup of a recurrence and every question before
  removing.** The menus of the top bar and the note of a person were left as they are.
- **A click beside a popup still closes it,** as before; it no longer reaches what lies there.
- **The table of recurrences has the four columns that were named.** How many cleaners a recurrence needs is
  no longer shown in the list.
- **The city was put on every shift of the schedule,** also on a day, where it is the heading of the column
  too, and on the weeks of a cleaner.
- **The seeded cleaners got the cities of their seeded assignments,** so that no shift of the demo lost a
  cleaner. A cleaner added by hand to a database in use gets no city by itself.
- **The rule on cities was built without a requirement,** since it was asked for outright. See question 1.
- **An assignment made before the rule stays.** The copy of the database in use has 3 of them. See question 2.
- **"Too small" was set at 84rem,** 1344 points: below that the week would be narrower than 46rem beside a list.

#### Not done

- No test checks the rule on cities, the popups or the layout: no requirement covers them (Rules 5 and 25).
  The fixture keeps a cleaner who works in Espoo only, for the test of a requirement on cities.
- No test starts the program on a database from before; that was tried by hand on a copy.
- The changes that mutator's run missed were not given tests (Rules 5 and 25).
- Nothing frees an assignment when the cities of a cleaner or the address of a customer change.
- Only Chrome on Windows was tried, with Node.js 26. Firefox, Safari and a real older browser were not; the
  versions that know `command` were taken from the web and not tried.
- The keyboard was tried with Escape only, and the accessibility checklist was not gone through.
- A running server shows nothing of this until it is started again, and the server of the demo needs the new
  `seed/demo.json` first; both were left to a human.

#### Questions

1. **A requirement for the cities.** Should `REQUIREMENTS.md` get "32. A cleaner will not be assignable to a
   shift of a customer in a city the cleaner does not work in."? A test of it can then be written.
2. **Assignments outside the cities.** Should an assignment be removed when the cleaner's cities or the
   customer's address change so that they no longer meet, as an absence removes one? And the 3 that exist?
   Proposal: yes to both.
3. **City on a day.** On a day each column is a city already. Should the shifts there show it too?
4. **Cleaners needed.** Should the table of recurrences show how many cleaners each needs, as a fifth column?

### 10:23:00: a shift fills its hours, a crowded grid folds, and a page stays centred beside its list

#### What changed

- **Why.** A shift of several hours stood in its first hour only, so the hours after it looked free. The lists
  beside the week pushed the page off its centre. A grid could be higher than the window. The menu of cleaners
  opened upwards and showed more names than could be read. Requirements 32 to 92 were found added to
  `REQUIREMENTS.md`; Requirement 47 names the hours 08:00 to 18:00.
- **A shift fills its hours.** `hourRows` in `src/domain/grid.ts` puts a shift into the cell of every hour from
  its start to its end. `spread` marks a shift `alone` when no other shift of its column shares an hour with
  it; such a shift is one block over its hours. Shifts that overlap stand one under the other in each hour, a
  later hour as a stub with the times, drawn in `views/schedule/hourgrid.html`.
- **The hours.** A day and a week always show 08:00 to 18:00, ten rows, the last of 17:00: `scheduleFirstHour`
  and `scheduleLastHour` in `config/app.json`, which replace `weekFirstHour` and `weekLastHour`. An hour outside
  them shows only when a shift lies there. A day without shifts has no column and says so.
- **Fitting and folding.** A grid of hours takes the height the window leaves and its rows share it. The new
  `public/scripts/fold.js` lays each block over its hours when everything fits, and otherwise folds the grid:
  each cell shows only how many shifts it holds, "3 työvuoroa", and a click on a row shows the shifts of that
  hour. A text too long for its block is cut at the end of the block.
- **Centred pages.** The customer page and the cleaner page are 72rem wide and centred again. The recurrences
  and the absences stand in the margin beside the week in a window of 110rem or wider, and below the week in a
  narrower one. The heading of the week and its hint share a line, to leave the grid more height.
- **Absences on the schedule.** The days of a cleaner's absences are red on every schedule of that cleaner:
  the week of the cleaner page, and the week and the month of the cleaner signed in. `scheduleOf` reads them
  itself, so `absenceView` no longer hands them over. The colour is `--danger`, also on the calendar.
- **The chooser.** The cleaner to assign is picked in a search field with a list of five names under it,
  `views/schedule/tending.html` and the new `public/scripts/chooser.js`. The list opens below the field,
  is narrowed while a name is typed, and closes when a cleaner is picked.
- **The shift on a customer page** has a button with a pencil in place of the wide "Muokkaa", the new
  `public/icons/edit.svg`; a click anywhere on a block opens the popup. The cleaners stand above the number
  needed, so that they are cut last.
- **City.** A shift on a day no longer shows its city; the headings of the city columns are larger.
- **Files.** The scripts moved to `public/scripts/`, which now holds six. `public/planner.css` is new and took
  the styles of the two pages out of `public/grid.css`. `sheets` and `scripts` in `config/app.json` list
  several files for a page, and `views/layout.html` loads each.
- **Tests.** 42, up from 41: Test 39, in the new `tests/periods.test.ts`, checks that a week without shifts
  shows the hours 08:00 to 17:00 (Requirement 47). The three tests of the rules became Tests 40 to 42.
- **Checked.** All 42 tests passed, with `npm run check` and `check-rules.sh`. With `scheduleFirstHour` set to
  6, Test 39 failed and no other; the setting was put back. crapper: no function over 8.7, after the two new
  scripts were split into functions of one or two paths. dryer: no duplicate. mutator: 312 changes, 150 caught,
  157 missed, 5 in code no test runs. The program was run on port 8318 with a freshly seeded database and
  looked at in Chrome in 31 screens, 1920, 1600, 1440, 1280 and 390 points wide: no page scrolled; the title,
  the details and the week of a customer and of a cleaner were in the middle of the window at every width; a
  shift of 10:00 to 12:30 lay over the rows of 10:00, 11:00 and 12:00; the week of a customer and of a cleaner
  was not folded from 1280 points up, and the schedule of all customers was folded and opened a row at a
  click; three days of an absence were red; the list of cleaners opened below its field, 152 points high for
  five names, "an" left 8 of 28 names, and a click put the name into the field and closed the list.
- **Documents.** `TESTS.md`: Test 39, and the numbers of Tests 40 to 42. `MAINTAINER.md`: the settings, the
  scripts and style sheets, the table of files, The schedule (hours, a shift fills its hours, fitting the
  window, width, absences, the chooser, beside the week), Tests, and the rules for changing the code.
  `TERMINOLOGY.md`: block, stub, fold, chooser. `README.md` and `AGENTS.md`: the hours, the scripts and the
  number of the last test. `DECISIONS.md`.
- **Answers.** Of the questions of 09:25:27, in
  [a popup blocks its page, cleaners are assigned only in their cities, and lists stand beside the week](#092527-a-popup-blocks-its-page-cleaners-are-assigned-only-in-their-cities-and-lists-stand-beside-the-week):
  the requirement on cities was added, as Requirement 77 (1); a shift on a day does not show its city (3).
- **Replaced.** From 09:25:27, same section: the city on the shifts of a day; the lists beside the week from
  84rem, and pages as wide as the schedule. From 00:21:45, in
  [a shift is added by a slot of the week, removing asks first, and the lists are narrowed to a city](#002145-a-shift-is-added-by-a-slot-of-the-week-removing-asks-first-and-the-lists-are-narrowed-to-a-city):
  a week from 06:00 with a row of 18:00, and a shift in the hour it begins in only.

#### Assumptions

- **"Always 08:00 to 18:00" was read as at least those hours:** a shift before 08:00 or after 18:00 adds its
  hours, as the demo has shifts that end at 19:30. See question 3.
- **"Fit the page" was read as the grid of hours never being higher or wider than its place when the page
  opens.** A window too low for ten rows of 24 points still scrolls the page's content, not the page.
- **A block whose text is too long is cut, and the grid is not folded for it.** See question 4.
- **"Minimise rows" was read as all rows at once,** each cell with its own number, and a click opening one row.
- **The width for a list beside the week became 110rem,** 1760 points: the centred week keeps at least 62rem
  there. It breaks the 84rem of Requirements 91 and 92. See question 1.
- **Requirement 49 was read as met on a day by the heading of the column.** See question 2.
- **Only the menu of the cleaner to assign became a chooser;** "Korvaa" stays a menu of the browser.
- **The larger headings are those of the city columns only;** the days of a week kept their size.
- **The red is `--danger`,** not the colour of unassigned, so that absent and unassigned differ.

#### Not done

- No test checks this round's behaviour beyond the hours: no requirement covers a shift over its hours, the
  folding, the chooser or the absences on a schedule (Rules 5 and 25). See question 6.
- Requirements 32 to 92 have no tests of their own, except 47. See question 5.
- The changes that mutator's run missed were not given tests (Rules 5 and 25).
- On a phone, 390 points wide, a folded week is still 51 points wider than its place and scrolls sideways.
- The chooser is a list box of the browser; a phone may draw it as its own menu. Not tried on a phone.
- Without scripts the pages were not looked at; the styles for that case were written, not tried.
- Only Chrome on Windows was tried, with Node.js 26. Firefox and Safari were not.
- The keyboard was not tried on the chooser or on a folded grid, and the accessibility checklist was not gone
  through.
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **Requirements 91 and 92 and the centre.** They put the lists beside the week from 84rem. A centred week
   with a list in the margin needs 110rem to stay readable. Should the two requirements name 110rem, or no
   width at all, such as "in a window wide enough for both"?
2. **Requirement 49 on a day.** A shift on a day no longer shows its city itself. Should 49 say "of a week or a
   month", or is the heading of the column enough?
3. **Shifts outside 08:00 to 18:00.** Should the grid grow for them, as now, or stay at ten rows and cut them?
   And should a row of 18:00 show, so that the last label reads 18:00? Proposal: as built.
4. **Text cut in a block.** Should a text that does not fit its block be cut, as now, or fold the whole grid?
5. **Tests for Requirements 32 to 92.** Should they get tests in a round of their own? Those on appearance, 83
   to 92, cannot be checked by a test of pages.
6. **Requirements for this round.** Should `REQUIREMENTS.md` get these, so that tests can be written?
   "93. A shift on a schedule with time of day slots will occupy every slot from its start to its end."
   "94. A schedule with time of day slots whose shifts do not fit the window will show the number of shifts
   in each slot." "95. Clicking a row of a schedule that shows numbers will show the shifts of that hour."
   "96. The days of an absence will be marked on the schedule of the absent cleaner." "97. The cleaner to
   assign will be chosen from a list that shows five cleaners at a time." "98. The list of cleaners to assign
   will be narrowed while the supervisor types a name."
7. **Still open** from 09:25:27: assignments outside the cities (2), cleaners needed in the table of
   recurrences (4). From 01:03:58: the calendar on the cleaner page, how a weekly shift is started, the
   weekday of a recurrence, and a blue "Tallenna" everywhere.

### 11:01:56: the heading row of a grid is only as high as its text, in Firefox too

#### What changed

- **Why.** In Firefox the heading row of a grid of hours took nearly all the height of the grid, and the hours
  were pressed into thin rows at its foot. It was reported with two pictures of a day of the schedule. The
  section of 10:23:00,
  [a shift fills its hours, a crowded grid folds, and a page stays centred beside its list](#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list),
  had been looked at in Chrome only, where the fault does not show; this section corrects its **Checked.**
  point in that respect.
- **The cause.** The grid is as high as its place, and a browser must hand the spare height to the rows.
  Every cell of the hour rows had a set height of 1.5rem and the heading row had none. Firefox gives the spare
  height to the rows without a set height, so all of it went to the heading row. Chrome shares it among all
  rows.
- **The heading row.** In `public/grid.css`, `.grid thead th` now has a set height, 1px, which a table cell
  outgrows to the height of its text and no further, and `.grid td` has none. The rows of hours, and the weeks
  of a month, are now the rows without a set height and share what is left in both browsers. The calendar of
  absences keeps its 4.5rem a day.
- **Tests.** 42, unchanged. No test was added: how high a row is drawn is decided in a browser, and no test
  of the project runs one.
- **Checked.** The fault was first reproduced in Firefox 161 without a window, at 1920 by 1000 points: the
  heading row of a day was 481 points high and each of its twelve hours 25. After the change it was 39 points
  and each hour 62; at 3824 by 1871 points, the size of the pictures, 40 and about 134. The week, the month,
  the customer page, the cleaner page with an absence and the calendar of absences were looked at in Firefox
  too: every heading row as high as its text, the blocks of the shifts over their hours, the rows equal. The
  31 screens of 10:23:00 were run again in Chrome: the same heights as before, 39, 57 and 33 points for the
  heading rows, and no page scrolled. All 42 tests passed, with `check-rules.sh`. crapper, dryer and mutator
  were not run: only a style sheet changed, which none of them reads.
- **Documents.** `MAINTAINER.md`: Fitting the window, and the rule to try a grid in Firefox and Chrome.
  `DECISIONS.md`.

#### Not done

- In Firefox only pictures of pages were taken: no click, so the popups, the chooser, dragging and the opening
  of a folded row were not tried there.
- Safari was not tried, nor a phone.
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **The browsers to try.** Should every change of a page be looked at in Firefox and Chrome from now on, and
   is Safari needed? Proposal: Firefox and Chrome, as the guide now says.

### 12:00:57: a cleaner is swapped in a seat, an open shift has an assign button, and nothing moves when something opens

#### What changed

- **Why.** Seven wishes were given for the schedule and for the popup of a shift, and Rule 32 was found added
  to `RULES.md`: whatever opens or expands may not make other parts of the page move or change size. The list
  of the chooser broke it, and so did three other parts.
- **Seats.** The popup of a shift shows a seat for each cleaner assigned and for each cleaner still needed,
  made by the new `seatsOf` in `src/domain/roster.ts`. Every seat is a chooser in
  `views/schedule/tending.html`: a held seat shows its cleaner, and choosing another swaps them; a vacant seat
  assigns. The field for a free cleaner and the menu "Korvaa" are gone. The seats stand first in the popup,
  above the form of the shift, so that a list has room below it.
- **The chooser.** `public/scripts/chooser.js` puts the list right under its field, fixed to the window, so
  that it covers what is under it and moves nothing, not the field either. A click on a name, or Enter, sends
  the choice at once; the button "Määrää" shows only without the script.
- **The button that assigns.** An unassigned upcoming shift on the customer page has a button with a person
  and a plus, the new `public/icons/assign.svg`, before the pencil. It opens the popup with the first vacant
  seat entered and its list open.
- **The schedule.** A shift shows no cleaners there. The address is a link to the customer for the supervisor
  in every hour of the shift, also on a stub, in `views/schedule/hourgrid.html`.
- **An unfolded row** shows the shifts of its hour in a panel under each cell, over the rows below, or above
  the row when there is more room there; the rows keep their height. `room` in `public/scripts/fold.js`
  measures the space, and only one row is unfolded at a time.
- **Weekdays.** The table of recurrences names the weekday in the plural, the new texts `weekdays`:
  "Tiistaisin", "Tisdagar", "Tuesdays".
- **The stepper.** "Siivoojia tarvitaan" has the buttons − and + beside it, each 44 points square, as high
  as the field, in place of the arrows of the browser: the new `public/scripts/stepper.js`.
- **The note** is added and changed in a popup; the field no longer opens in its place.
- **The last day of a new recurrence** stands beside "Toistuu viikoittain" and keeps its place while the box
  is not ticked.
- **The first field of the popup** entered when it opens is the day of the shift, `autofocus` in
  `views/forms/shiftform.html`, so that no list opens before it is asked for.
- **Texts.** Added: `weekdays`, `assign.swap`, `shift.fewer`, `shift.more`. Removed: `assign.replaces`,
  `assign.nobody`, `assign.choose`.
- **Tests.** 42, unchanged in number. Test 16 now sends the form of the held seat, found by the new `seatOf`
  in `tests/support/harness.ts`. The tests of `tests/customer.test.ts` moved down one line.
- **Checked.** All 42 tests passed, with `npm run check` and `check-rules.sh`. With the cleaner to replace
  taken out of the seat's form, Test 16 failed and no other; it was put back. crapper: no function over 8.7.
  dryer: no duplicate. mutator: 313 changes, 153 caught, 155 missed, 5 in code no test runs. The program was run
  on port 8318 with freshly seeded databases. In Chrome, 36 screens: no page scrolled; with a list open, a
  number stepped, the weekly box ticked, a note opened, a menu of the top bar opened or a row unfolded, every
  measured part of the popup and of the page kept its place and size; the list was 152 points high, right
  under its field, also 1280 by 720 points; the button that assigns left the vacant seat entered with 39
  names; "an" left 5; leaving a held seat put the name back; a pick swapped a cleaner, and another filled the
  vacant seat, after which the button was gone; a week unfolded at 10:00 showed 45 shifts, each with a link to
  its customer, in panels within the grid, and at 16:00 above the row. In Firefox 161, 32 screens: the same
  places and sizes for the popup, the stepper, the note and the panels.
- **Documents.** `MAINTAINER.md`: the scripts, a shift, fitting the window, the customer page (seats, the
  chooser, the button that assigns, the buttons − and +), the recurrences, the note, Popups, and Rule 32 in
  the rules for changing the code. `TESTS.md`: Test 16, and the lines of Tests 13 to 26. `TERMINOLOGY.md`:
  seat, stepper. `AGENTS.md`: seven scripts. `DECISIONS.md`.
- **Replaced.** From 10:23:00, in
  [a shift fills its hours, a crowded grid folds, and a page stays centred beside its list](#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list):
  the list of the chooser in the flow of the popup, and the row that grew when unfolded. From 23:40:54 of
  2026-11-30, in
  [lists are searched while typing and sorted by their headings, and a customer page shows a week and notes](DEVLOG1.md#234054-lists-are-searched-while-typing-and-sorted-by-their-headings-and-a-customer-page-shows-a-week-and-notes):
  the note that opened in its place.
- **Rules.** Rule 32 was read as covering every part that opens: a list, a row, a note and a field that shows
  only sometimes.

#### Assumptions

- **"One click" was read as one click to the names:** the button opens the popup with the list of the vacant
  seat open; the second click picks the cleaner and sends. See question 2.
- **The button that assigns stands on the customer page only,** where shifts are managed. See question 1.
- **On a block too low or narrow for two buttons the pencil is cut, not the button that assigns;** both open
  the same popup.
- **"Don't show cleaners in the schedule" was read as the schedule of all customers and the cleaner page;**
  the customer page keeps them, on upcoming and on ended shifts.
- **A held seat cannot be emptied,** only swapped, as before. See question 3.
- **Rule 32 was read strictly:** the row that grew when unfolded broke it, although that row was asked for at
  10:23:00, and so did the note and the last day of a new recurrence. See question 4.
- **The seats stand before the form of the shift,** so that the list, which always opens downwards, fits the
  window.

#### Not done

- No test covers the seats beyond Test 16, the button that assigns, the links, the plural or the stepper: no
  requirement names them (Rules 5 and 25). See question 5.
- In Firefox the list could not be opened by entering its field: Firefox without a window gives a page no
  focus. Its place, its narrowing and a pick were tried there by starting the script's own handler; the
  opening itself was tried in Chrome only.
- The keyboard was not tried: the arrow keys and Enter in a chooser.
- On a phone, 390 points wide, the panels of an unfolded row are as narrow as the columns, 41 points, and
  cannot be read.
- Safari, a real phone and the pages without scripts were not tried.
- The changes that mutator's run missed were not given tests (Rules 5 and 25).
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **The button that assigns on the schedule.** Should the schedule of all customers have it too? It would
   need the free cleaners of every shift shown, about 40 on a day. Proposal: no, the address leads to the
   customer page.
2. **A pick is sent at once.** A click on a name assigns or swaps without a "Tallenna". Is that wanted, or
   should a pick wait for a button?
3. **Emptying a seat.** A cleaner can be swapped but not taken off a shift. Should a held seat have a button
   that removes its cleaner?
4. **The unfolded row.** Its shifts now lie over the rows below instead of making the row higher. Is that the
   reading of Rule 32 meant, also for the note and the last day of a new recurrence?
5. **Requirements for this round.** Should `REQUIREMENTS.md` get these, so that tests can be written?
   "A shift on the schedule will link its address to the customer page for the supervisor." "A shift on the
   schedule will not show its cleaners." "An unassigned shift on a customer page will have a button that
   opens the list of assignable cleaners." "The popup of a shift will show each assigned cleaner in a seat."
   "Choosing a cleaner in a held seat will replace the cleaner of that seat." "The list of weekly recurring
   shifts will name the weekday in the plural."
6. **Still open** from 11:01:56, in
   [the heading row of a grid is only as high as its text, in Firefox too](#110156-the-heading-row-of-a-grid-is-only-as-high-as-its-text-in-firefox-too): the browsers to try. From
   10:23:00: the width of Requirements 91 and 92, Requirement 49 on a day, shifts outside 08:00 to 18:00, text
   cut in a block, tests for Requirements 32 to 92, and the requirements proposed there.

### 13:20:29: a shift stands in the hour it begins in, a customer has regular cleaners, and the SQL suits two databases

#### What changed

- **Why.** Six wishes were given. The schedule showed one shift in every hour it covered, and so several
  times; a customer had no cleaners of its own; a swap happened at one click; the buttons that remove a
  customer and a cleaner stood on their pages; a password had to be thought up; and the database is to be
  PostgreSQL.
- **The schedule.** A shift stands in the row of the hour it begins in and in no other: `hourRows` in
  `src/domain/grid.ts` no longer puts it into its later hours, and the stub is gone from
  `views/schedule/hourgrid.html` and `public/grid.css`. A count counts each shift once. The panel of an
  unfolded row starts at the top of its row and never opens upwards; `room` in `public/scripts/fold.js` gives
  it the space down to the foot of the grid. In a grid that fits, a shift alone in its column is still one
  block over its hours.
- **Regular cleaners.** A new table, `regular`, holds the regular cleaners of a customer. The customer page
  lists them in its right margin, with a button that removes each and a chooser that adds one, `addRegular`
  and `removeRegular` in `src/handlers/customers.ts`. The new `makeShift` in `src/domain/roster.ts` adds every
  shift, by a slot or by a recurrence, and assigns the regular cleaners whom nothing blocks and who work in
  the city, until the shift has the cleaners it needs: the statement `regular.assign`.
- **A swap asks first.** In the popup of a shift a held seat shows its cleaner as text beside the button
  "Vaihda". The button lays the chooser over the name; a choice opens a question with the two names,
  "Vahvista" and "Peruuta". `send` and `open` in `public/scripts/chooser.js`.
- **Removing.** The buttons that remove a customer and a cleaner stand under the forms that change them,
  `views/forms/customerform.html` and `views/forms/cleanerform.html`, and no longer on their pages.
- **A password is made by a button.** "Luo", beside the password field of a cleaner, fills in 10 characters
  with at least one small letter, capital, digit and sign, and shows them. `generate` is in
  `public/scripts/fields.js`, which `stepper.js` was renamed to, since `public/scripts/` holds 7 files
  (Rule 14). The settings `generatedLength` and `generatedSets` are new in `config/app.json`.
- **SQL for two databases.** Eight statements were rewritten into a form SQLite and PostgreSQL both run:
  `ON CONFLICT DO NOTHING` for `INSERT OR IGNORE`, `CASE` for `iif` and for `max` and `min` of two values,
  `string_agg` for `group_concat`, `FALSE` for 0 beside a truth value, `CAST` around a value compared with
  `NULL`, and `BEGIN` alone. The `id` of a new row comes from `RETURNING id` through the new `add` in
  `src/store.ts`; `run` gives nothing back. `recurrence.rewind`, which reckoned a date in SQL, is now `rewind`
  in `roster.ts`. `shift.upcoming`, which nothing used, was taken out.
- **Texts.** Added: `regular`, `remove.regular`, `sure.regular`, `assign.change`, `assign.ask`, `assign.to`,
  `assign.confirm`, `cleaner.generate`.
- **Demo data.** `seed/demo.json` names the cleaners of a customer's recurrences as its `regulars`, 152 in
  all; `plant` in `src/domain/seed.ts` stores them after the shifts.
- **Tests.** 42, unchanged in number. Tests 10 and 26 find the remove form on the page that changes the
  cleaner or the customer; Test 16 finds the held seat by its text, `seatOf` in `tests/support/harness.ts`.
- **Checked.** All 42 tests passed, with `npm run check` and `check-rules.sh`. With the remove buttons taken
  off the two forms and the cleaner to replace taken out of the seat's form, Tests 10, 16 and 26 failed and no
  other; they were put back. crapper: no function over 8.7, after `addRegular`, `rewind` and `send` were made
  simpler. dryer: no duplicate. mutator: 308 changes, 161 caught, 140 missed, 7 in code no test runs. The
  program was run on port 8318 with freshly seeded databases. In Chrome, 45 screens: no page scrolled; the
  schedule of a day held 40 shifts and that of a week 146, each once, in the row of its hour, and the counts
  added up to the same; the panel of 14:00 began at the top of that row, and no row changed its height; the
  regular cleaners stood in the right margin, one was added and one removed; a shift added by a slot got the
  customer's regular cleaner; "Vaihda" laid the search field over the name without moving anything, the
  question named both cleaners, "Peruuta" left the shift as it was and "Vahvista" swapped; the pages of a
  customer and of a cleaner had no button that removes them and the pages that change them had; "Luo" gave 10
  characters of all four kinds and moved nothing; changing a recurrence left its 8 shifts and its next day as
  they were. In Firefox 161, 34 screens: the same places and sizes.
- **Documents.** `MAINTAINER.md`: the scripts, a shift in the hour it begins in, the panel, seats and the
  chooser, regular cleaners, the password, where the remove buttons are, Popups, SQL, the new section "Moving
  to PostgreSQL", Recurrences, and a rule on SQL. `TESTS.md`: Tests 10 and 26. `TERMINOLOGY.md`: regular
  cleaner added, seat changed, stub removed. `AGENTS.md`: `fields.js`. `DECISIONS.md`.
- **Answers.** Of the questions of 12:00:57, in
  [a cleaner is swapped in a seat, an open shift has an assign button, and nothing moves when something opens](#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens):
  a swap asks before it is sent (2, in part; a vacant seat is still sent at once).
- **Replaced.** From 10:23:00, in
  [a shift fills its hours, a crowded grid folds, and a page stays centred beside its list](#102300-a-shift-fills-its-hours-a-crowded-grid-folds-and-a-page-stays-centred-beside-its-list):
  a shift in every hour it covers. From 12:00:57: the panel that opened above its row, the held seat that was
  a chooser, and the link on a stub. From 13:40:08 of 2026-11-30, in
  [the first version of the demo runs and is tested](DEVLOG1.md#134008-the-first-version-of-the-demo-runs-and-is-tested): SQLite as the database to stay with.

#### Assumptions

- **"A shift is where it starts" was read as: no shift in a later row.** A shift alone in its column is
  still drawn as one block over its hours where the grid fits, as on a customer page. See question 1.
- **"A 14:00 shift at 12" was read as the panel that opened above its row.** It now always opens downwards.
- **Regular cleaners are assigned to every new shift,** also to the shifts a recurrence makes, each for its
  own day. Shifts that exist when a cleaner is made regular are not touched. See question 2.
- **When a customer has more regular cleaners than a shift needs,** the ones made regular first are taken.
- **Only cleaners who work in the customer's city are offered as regular cleaners,** as for a seat.
- **"Generate" was added to the form of a cleaner only:** a customer has no password. See question 3.
- **The password made is shown as plain text,** since it has to be read to be handed on. See question 3.
- **"Prepare for PostgreSQL" was read as: make the SQL fit both, keep the database behind `store.ts`, and
  list the rest.** The driver and a store that answers later were not started. See question 4.
- **The Finnish question reads "Vaihdetaanko" with an arrow between the names,** to avoid inflecting names.

#### Not done

- Nothing was run on PostgreSQL: none is installed here. The rewritten statements were run on SQLite only.
- No driver, no schema for PostgreSQL, and the store still answers at once; see "Moving to PostgreSQL".
- No test covers the regular cleaners, the question before a swap, the password or the row of a shift: no
  requirement names them (Rules 5 and 25). See question 5.
- In Firefox the parts that need the field to be entered could not be tried: Firefox without a window gives
  a page no focus. The list of a swap was shown there by starting the script's own handler.
- The keyboard, Safari, a real phone and the pages without scripts were not tried.
- A database made before this has no regular cleaners until they are added on the page.
- The panel of a late row is low: at 17:00 it is one row high and scrolls.
- On a phone the panels are still as narrow as the columns.
- The button that removes a cleaner is under the form; in a window 1000 points high the form is scrolled to
  reach it.
- The changes that mutator's run missed were not given tests (Rules 5 and 25).
- A running server shows nothing of this until it is started again; that was left to a human.

#### Questions

1. **The block.** Should a shift alone in its column keep its block over its hours on the pages of a customer
   and a cleaner, or stand in its first hour only there too?
2. **Regular cleaners and recurrences.** Is it right that the shifts a recurrence makes get the regular
   cleaners? Should making a cleaner regular also fill the customer's open shifts that exist?
3. **Passwords.** A customer has no account. Is one wanted? Is the made password rightly shown as plain text?
4. **PostgreSQL.** Which driver, `pg`? It is a package at run time, against the decision on none, and needs
   lines in the hand-written lockfile. Where will PostgreSQL run, and may the store and all its callers be
   turned to answer later now? Proposal: answer these, then the steps of `MAINTAINER.md` are taken in order.
5. **Requirements for this round.** Should `REQUIREMENTS.md` get these, so that tests can be written? "A
   shift on a schedule of hours will stand in the row of the hour it begins in." "A customer page will list
   the regular cleaners of the customer." "The supervisor will be able to add a regular cleaner to a
   customer." "The supervisor will be able to remove a regular cleaner from a customer." "A new shift will be
   assigned the free regular cleaners of its customer." "Swapping a cleaner will ask for confirmation." "The
   form of a cleaner will have a button that fills in a generated password."
6. **The Finnish question.** Is "Vaihdetaanko Aino → Matti?" good enough, or is another wording wanted?
7. **Still open** from 12:00:57: the button that assigns on the schedule (1), emptying a seat (3), the
   reading of Rule 32 (4), the requirements proposed there (5), and the earlier ones it lists (6).

### 13:31:01: the new database is to run on the same Raspberry Pi as the program

#### What changed

- **Answers.** Of the questions of 13:20:29, in
  [a shift stands in the hour it begins in, a customer has regular cleaners, and the SQL suits two databases](#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases):
  PostgreSQL is to run on the Raspberry Pi that runs the program, which has about 3 GB to spare (4, in
  part). The driver, and whether the store may be turned to answer later, are still open.
- **Documents.** `DECISIONS.md`.

#### Not done

- Nothing was installed or changed on the Raspberry Pi, and no code was changed.

#### Questions

1. **3 GB of what.** Is it memory or disk, and which Raspberry Pi and which Debian is it? A small PostgreSQL
   is expected to fit either way; the version that Debian offers depends on the answer.

### 13:34:05: the Raspberry Pi is a 3B+, so the database must fit beside the program in 1 GB of memory

#### What changed

- **Answers.** Of the questions of 13:31:01, in
  [the new database is to run on the same Raspberry Pi as the program](#133101-the-new-database-is-to-run-on-the-same-raspberry-pi-as-the-program):
  the Raspberry Pi is a 3B+ (1, in part). That model has 1 GB of memory, so the 3 GB to spare is taken to
  be disk. Its Debian is not known yet; the commands to find out were given in reply.
- **Documents.** `DECISIONS.md`.

#### Assumptions

- **"Let's go with postgres" was read as the choice of the driver `postgres`,** the package with no
  packages of its own, over `pg`. It is not recorded as decided until confirmed. See question 1.

#### Not done

- No code was changed, and nothing was installed or changed on the Raspberry Pi.

#### Questions

1. **The driver.** Is `postgres` meant as the package to use, and may the store and its callers now be
   turned to answer later?
2. **The database of the tests.** The tests start on an empty SQLite database in memory, and no PostgreSQL is
   installed where they run. Should PostgreSQL be installed there, or should the tests use a PostgreSQL that
   runs inside Node.js, such as the package `@electric-sql/pglite`, as a package for developing only?

### 13:41:22: the Raspberry Pi runs Raspbian 13, which offers PostgreSQL 17

#### What changed

- **Answers.** Of the questions of 13:31:01, in
  [the new database is to run on the same Raspberry Pi as the program](#133101-the-new-database-is-to-run-on-the-same-raspberry-pi-as-the-program):
  the Raspberry Pi runs Raspbian 13 (trixie) in 32 bits, `armv7l`; it has 921 MB of memory, 725 MB of it
  available, and 3.1 GB of free disk on its card; its package `postgresql` is PostgreSQL 17 (1). The 3 GB to
  spare is disk, as was assumed at 13:34:05.
- **Documents.** `DECISIONS.md`.

#### Not done

- No code was changed. Nothing was installed on the Raspberry Pi; the commands to install PostgreSQL were
  given in reply.
- The questions of 13:34:05, on the driver and on the database of the tests, are still open.

### 13:46:04: the driver is postgres, and development gets a PostgreSQL 17 of its own in a folder beside the project

#### What changed

- **Answers.** Of the questions of 13:34:05, in
  [the Raspberry Pi is a 3B+, so the database must fit beside the program in 1 GB of memory](#133405-the-raspberry-pi-is-a-3b-so-the-database-must-fit-beside-the-program-in-1-gb-of-memory):
  the driver is the package `postgres` (1); the tests and the development use a PostgreSQL on the development
  machine, not one inside Node.js (2). It was also answered that the work so far is committed before the
  switch to PostgreSQL begins, so that the switch can be reviewed and undone on its own.
- **The package.** The registry gives `postgres` 4.2.0, with no packages of its own, for Node.js 18 or newer.
- **A PostgreSQL for development.** It is to be PostgreSQL 17, the major version the Raspberry Pi offers, unpacked
  from the official Windows binaries into the folder `postgresql` beside the project's folder, like the
  tools of ub-mode, and started by hand on port 5433 of this machine only. It needs no rights of an
  administrator and no service, and removing the folder removes it.
- **A file for later.** The steps for installing PostgreSQL on the Raspberry Pi were saved in
  `temp/pi-postgresql.md`, which git leaves out.
- **Documents.** `DECISIONS.md`.

#### Corrections

- The section of 13:20:29,
  [a shift stands in the hour it begins in, a customer has regular cleaners, and the SQL suits two databases](#132029-a-shift-stands-in-the-hour-it-begins-in-a-customer-has-regular-cleaners-and-the-sql-suits-two-databases),
  says under "Not done" that no PostgreSQL is installed where the tests run. That was wrong: only the
  search path of the shell had been looked at. A PostgreSQL 14 runs there as a service on port 5432. It is
  left alone: its version is past its end of life, it differs from the Raspberry Pi's, and its password is
  not known to the project.

#### Not done

- No code was changed. The switch waits for the commit.
- The statements have still not been run on PostgreSQL.

#### Questions

1. **Signing in to the PostgreSQL of development.** It is set up to trust every connection from this machine
   itself, without a password, and to listen to no other machine. The data is fabricated. Is that enough, or
   is a password wanted there too?

### 13:58:12: a PostgreSQL 17 for development stands beside the project, and every statement is prepared on it

#### What changed

- **Why.** PostgreSQL is first to be tried on the development machine, so that the work can go on there
  without the Raspberry Pi.
- **A PostgreSQL for development.** PostgreSQL 17.12 was unpacked from the official Windows binaries into
  the folder `postgresql` beside the project's folder: the server, its libraries and its shared files, 143
  MB, without the documents and the headers. Its data folder was made with UTF-8 and the plain collation
  `C`. It listens on port 5433 of this machine only and asks for no password. `start.cmd` and `stop.cmd` in
  that folder start and stop it. It holds an empty database, `tyovuoroapuri`. Nothing of it is in the project.
- **The statements were tried.** A draft of the schema for PostgreSQL was written and loaded into a scratch
  database, and all 68 statements of `sql/queries/` were prepared on it with each `:name` turned into a
  numbered value: none failed. The three triggers, the views and the removal of a customer with its shifts
  were tried with a few fabricated rows and did as on SQLite: a blocked cleaner was refused, the regular
  cleaners were assigned up to the number needed, an absence and a moved shift freed the cleaners they block.
- **What was learnt for the switch.** Only `signin.failures` gives a count that the driver would hand over
  as text; the count of the view `staffing` is cast in the draft. The cities of a cleaner are cast to text
  there, so that `cleaners.ts` reads them as now. Truth values come back in `customer.overview`,
  `session.account` and `shift.during`. A refused statement ends the transaction it is in.
- **The draft** is kept in `temp/schema-pg-draft.sql`, which git leaves out, until the switch puts it in
  `sql/`.
- **Tests.** 42, unchanged; no code was changed.
- **Checked.** `start.cmd` and `stop.cmd` were each run and the port was seen to open and close. The server
  was left stopped. `check-rules.sh` passes.
- **Documents.** `MAINTAINER.md`: "Moving to PostgreSQL".

#### Obstacles met, and how they were solved

- The first unpacking left out folders that the server needs; they were unpacked again with another tool.
- A command that started the server did not return while the server ran, because the server kept the
  command's output open. The output is now sent to a file.

#### Not done

- The switch itself: the driver, the store that answers later, its callers, and the tests. It waits for the
  commit of the work so far.
- The program has not run on PostgreSQL, and the tests still use SQLite.
- The downloaded archive, 386 MB, and four small files of output in the folder `postgresql` were left for a
  human to delete.

### 14:45:01: the program runs on PostgreSQL

#### What changed

- **Why.** The work so far was committed, and no password was accepted for the PostgreSQL of development,
  so the switch could be made.
- **The store.** `src/store.ts` now speaks to PostgreSQL through the package `postgres` 4.2.0. It turns each
  `:name` into a numbered value, shows every statement to the database at the start, and answers later:
  `all`, `get`, `run`, `add` and `transaction` give promises. `transaction` hands its work a store of its
  own. `node:sqlite` is used no more.
- **Everything that calls the store waits for it:** `app.ts`, `web.ts`, `main.ts`, `roster.ts`, `seed.ts` and
  the handlers. The functions of `roster.ts` now take the settings and the store as one, which `app` is.
- **The schema.** `sql/schema.sql` is written for PostgreSQL 17: identity columns, `bigint` for the two
  times in seconds, three trigger functions, and the cities of a cleaner as text of JSON.
- **The statements.** `transaction.begin`, `commit` and `rollback` were taken out, the count of
  `signin.failures` is cast to a whole number, and `recurrence.due` locks its rows.
- **Recurrences under a lock.** Requests now run side by side, so two could both make the shifts of a
  recurrence. `extendRecurrences` asks for the due recurrences again inside its transaction, under the lock.
- **Settings.** `database` is the address `postgres://postgres@localhost:5433/tyovuoroapuri`. The new
  `databaseVariable` names the environment variable, `DATABASE_URL`, that replaces it where it is set.
- **Packages.** `postgres` is in `package.json` and, by hand, in `package-lock.json`; `npm ci` accepted it.
- **Tests.** 42, unchanged, and no test file changed. `start` in `tests/support/harness.ts` makes a schema
  in the database `tyovuoroapuri_test` for each test and removes it afterwards; `setup.json` holds how.
- **GitHub.** `.github/workflows/checks.yml` starts a PostgreSQL 17 for the tests.
- **Checked.** All 42 tests passed on PostgreSQL, in 5 seconds, with `npm run check` and `check-rules.sh`;
  no schema was left behind. A scan with the type checker found no call of the store that is not waited
  for. crapper: no function over 8.7. dryer: no duplicate. mutator: 315 changes, 242 caught, 66 missed, 7 in
  code no test runs. The program was run on port 8318 on a fresh database: the demo data was planted in 6
  seconds, with as many customers, cleaners, recurrences and regular cleaners as on SQLite. In Chrome the
  34 screens of the last round measured the same as on SQLite, and on 11 more a regular cleaner was added and
  removed, a cleaner swapped and a recurrence changed; the program logged no error. With every recurrence made
  due and eight requests sent at once, no shift was made twice; with the lock taken out, 740 were, and the
  lock was put back. `src/main.ts` was started with `DATABASE_URL` set while the settings named a database
  that does not exist, and answered; without the variable it stopped and named that database.
- **Documents.** `MAINTAINER.md`: both chapters on the server, the settings, starting the demo data afresh,
  SQL, "PostgreSQL" in place of "Moving to PostgreSQL", Recurrences, Packages, Tests, the files, the diagram
  and a rule. `AGENTS.md` and `README.md`: the stack, what running needs, and the driver among the
  acknowledgements. `DECISIONS.md`.
- **Answers.** Of the question of 13:46:04, in
  [the driver is postgres, and development gets a PostgreSQL 17 of its own in a folder beside the project](#134604-the-driver-is-postgres-and-development-gets-a-postgresql-17-of-its-own-in-a-folder-beside-the-project):
  no password is needed while only this machine connects (1).
- **Replaced.** From 13:20:29: statements that two databases run, and a move that waits. From 13:40:08 of
  2026-11-30: no runtime dependencies, SQLite, and a database in memory for the tests.

#### Assumptions

- **The server's address of the database comes from `DATABASE_URL`,** set in its service. See question 1.
- **The data of SQLite is not moved:** it is the demo data, and an empty database is filled anew.
- **Names are sorted byte by byte,** as on SQLite: the databases of development use the collation `C`.

#### Not done

- Nothing was tried on the Raspberry Pi; the steps in `MAINTAINER.md` for it are untried. The server must
  not get this version before PostgreSQL is installed there.
- The workflow of GitHub was not run; it runs at the next push.
- Firefox was not looked at again: no page, style sheet or script changed.
- A request is no longer one unbroken piece of work. Only the making of shifts by recurrences was guarded;
  other pairs of requests at the same moment were not looked at.
- The changes that mutator's run missed were not given tests (Rules 5 and 25).
- The folder `data/` with the old SQLite file, the downloaded archive and the scratch databases whose names
  begin with `look_` and `check` were left for a human to delete. mutator's run left 614 schemas in the
  database of the tests, since a run it cuts short does not tidy up; that database was made anew.
- A server that runs now keeps the old code and SQLite until it is started again, with PostgreSQL running.

#### Questions

1. **The address on the server.** Is an environment variable in the service the wanted way? The other way
   is a second file of settings on the server.
2. **The log is full.** Part 2 holds this one day and is at the limit of 1000 lines, so Rules 18 and 22
   cannot both be kept by the next section of today. Proposal: allow a day to go on in a new part.
3. **Still open:** the questions of 13:20:29 other than PostgreSQL, and those it lists.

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
  [a cleaner is swapped in a seat](#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens):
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
  [a cleaner is swapped in a seat](#120057-a-cleaner-is-swapped-in-a-seat-an-open-shift-has-an-assign-button-and-nothing-moves-when-something-opens):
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
