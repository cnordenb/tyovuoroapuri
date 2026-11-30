# Development log, part 2

Part 2 of the development log. It follows [part 1](DEVLOG1.md). The decisions made in the log are listed in
[DECISIONS.md](../DECISIONS.md).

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
