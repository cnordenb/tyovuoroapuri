# Development log, part 4

Part 4 of the development log. It follows [part 3](DEVLOG3.md). The decisions made in the log are listed in
[DECISIONS.md](../DECISIONS.md).

- [2026-12-03](#2026-12-03)

## 2026-12-03

### 10:47:39: what the accessibility audit found is mended

#### What changed

- **Why.** The audit of 2026-12-02 listed 15 changes, four decisions and one fault, and changed no file of the
  program. Its questions were answered, and everything it found that a change of the program can mend was to
  be mended.
- **Answers.** Of the questions of 2026-12-02 01:30:43, in
  [accessibility is tested](DEVLOG3.md#013043-accessibility-is-tested):
  a session lasts 20 hours, and a popup warns one minute before it ends (1); the seconds of the clock are
  essential, so the clock stays as it is (2); the top bar and the side panel may scroll away in a low window
  (3); the tick box "Laajenna kaikki" is mended and has a regression test (7), as part of the answer that
  everything the audit found that can be mended is to be mended. Questions 4, 5, 6 and 8 are still open.
- **A session** lasts 72000 seconds, `sessionSeconds` of `config/app.json`; it was 43200. The new setting
  `sessionWarningSeconds` is 60. `session.account` in `sql/queries/accounts.sql` also reads `expires_at`,
  `warnsAt` in `src/app.ts` reckons the moment of the warning, the clock of `views/layout.html` carries it as
  `data-warns`, and `warn` in `public/scripts/clock.js` then opens the popup `#ending` of `layout.html` once.
  The popup only warns.
- **Names.** Every `dialog` has `aria-labelledby` to its heading or question (`tending.html`,
  `notesform.html`, `repeatform.html`, `sure.html`, `layout.html`). The `summary` of each menu is named
  "Teema: …" or "Kieli: …", and the icon beside it is hidden from the accessibility tree. The second `nav` of
  `browse.html` has the text `schedule.steps`. The `title` of a customer's or cleaner's page starts with the
  name. The pencil and the button that assigns name the day and the times of their shift.
- **The skip link.** Every page starts with a link of the class `skip` to `#main`, the text `skip`, shown while
  it has focus.
- **What a colour told is also told otherwise.** A block starts with its state and kind as text of the class
  `unseen`, which only a screen reader gets (`chip.html`). Today has `aria-current="date"` in the month and
  the year as well. A day of the year with shifts says how many, and how many unassigned, as such text; a
  weekday of the year gives its whole name; the heading of a day of an absence says "Poissa". To the eye, a
  one-off shift has a dashed stripe, today a frame in the month, and an absence a hatching (`grid.css`).
- **Contrast and sizes.** The fill of an unassigned shift is `--open` at 20% over `--paper`; it was 28%. The
  pencil, the button of a count and a day of the year are at least 1.5rem each way, a folded grid at least
  17rem wide, and the year shows one month a row in a window narrower than 30rem.
- **Errors.** A function of `src/domain/parse.ts` now gives the fields or a `Fault`, the names of the wrong
  fields and the key of the text; it gave the fields or nothing. `customerform.html` and `cleanerform.html`
  mark each wrong field with `aria-invalid`, tie the text `error.field` to it with `aria-describedby`, and
  put focus on the first. A shift or a recurrence whose end is not after its start is refused with the text
  `error.order`; `ordering` in `public/scripts/fields.js` refuses it in the browser before it is sent.
- **Required fields** have a star before their label, from the style sheet, and each form with one starts with
  the line `form.required`.
- **The chooser.** Its field has `role="combobox"`, `aria-controls` and `aria-expanded`, which `unfold` in
  `public/scripts/chooser.js` keeps true while the list shows. Escape closes the list and leaves the popup
  open. `seatsOf` in `src/domain/roster.ts` numbers the seats of a shift, so that each list has an `id` of
  its own.
- **Status.** The hourglass is hidden from the accessibility tree. A `p` of the class `said` with
  `role="status"` follows it: `tell` in `menus.js` writes "Ladataan" into it while a page loads, and
  `finder.js` the number of rows after a search, the text `list.found`.
- **A drag** over slots is given up by Escape (`drop` in `slots.js`).
- **The reload at midnight** waits while a popup is open or a field has been changed (`busy` in `clock.js`).
- **A window under 40rem both ways** scrolls as a whole: the last media query of `public/bar.css`.
- **The tick box "Laajenna kaikki"** has room: the schedule of a customer's or cleaner's page is at least
  30.5rem high, 2.5rem more than before.
- **Tests.** 350, up from 328. New: Test 252, a regression test of the tick box; Tests 298 to 310 and 329 to
  336, accessibility tests. Changed: Test 316 (302 before) shows every `dialog` of a page and no longer only
  the popup of a shift; Test 328 (314 before) ticks "Laajenna kaikki" first, and `clipped` in
  `tests/support/audit.js` measures the text itself and no longer the box, which grew with a button. No test
  is a todo test any more: 297, 316, 317, 320 and 328 pass. Test 310 was written last, see below.
  Renumbered: 252 to 284 are 253 to 285, 285 to 296 are 286 to 297, 297 to 314 are 311 to 328, and 315 to 328
  are 337 to 350.
- **Checked.** `npm run check` passes. `npm test`: 350 tests, all pass, none is todo. Each of the 22 new tests,
  and Tests 297, 316, 317, 320 and 328, was seen to fail with a view, a style sheet, a script or a function
  broken on purpose, and every file was restored. `check-rules.sh` passes. crapper on `src/` and
  `public/scripts/`: 9.6 at most, `compile` in `template.ts`, unchanged; five new functions of the scripts
  scored 12 to 20 at first and were split. dryer at 0.8 on `src/`, `public/scripts/` and `tests/`: nothing.
  mutator, one mutant at a time, with the 246 tests that need no browser: on `parse.ts` 20 changes, 10 caught
  and 10 missed, all ten in functions that were not changed, most at the limits of lengths; on `app.ts` 37
  changes, 35 caught, and the two missed, in `warnsAt`, were made by hand and caught by Test 333, which needs
  a browser; on `cleaners.ts` 18 changes, 16 caught, of the two missed one led to a stricter Test 310 and the
  other is under Not done. No schema was left in the database of the tests.
- **Documents.** `TESTS.md`: the 22 new tests, the entries of Tests 297, 316, 317, 320 and 328, and the
  numbers from 253 on. `MAINTAINER.md`: the two settings of a session, the warning, the skip link, the status
  element, the class `unseen`, refused forms and `Fault`, the chooser, Escape in a drag, the reload, the low
  window, a name for a new popup, no todo test, and four numbers of tests.
  `AGENTS.md`: Test 339. `TERMINOLOGY.md`: session, warning of a session, skip link, status
  element, wrong field. `DECISIONS.md`.

#### How the request was read

- **"Add a warning popup"** was read as a popup that warns. It does not make the session longer, and its text
  names no number of seconds, so that the setting can change without the texts.
- **The checklist.** `ACCESSIBILITY.md` was not changed, and no box of it was ticked.
- **Answer 3** was read as leave to let Requirements 40 and 271 not hold in a window both narrower and lower
  than 40rem. Above that nothing changed: the windows of the tests of those requirements are larger.
- **Each new test names a success criterion,** as before; Test 252 is a regression test.

#### Decisions where rules met each other

- **Rule 14 and a new script.** `public/scripts/` holds seven files. The warning went into `clock.js`, which
  already knows the moment of the server, and the check of the times into `fields.js`.
- **Rule 32 and the chooser.** Escape hides the list by a class and moves nothing.
- **Rule 25 and the tools.** No test was written for crapper or mutator alone. The test of the cleaner's form,
  310, was written after a look at what no test ran, and covers a form that the audit named.

#### Obstacles met, and how they were solved

- **A test that could not fail.** Two new tests passed with the program broken on purpose: the test of titles
  compared titles of pages with different headings, and the test of the times looked for the text anywhere in
  the page. They now compare the titles of two customers, and read the alert.
- **A probe that measured a button.** Test 314 failed on a low block because its pencil had grown, not
  because text was cut. `clipped` now compares the boxes of the text with the box that cuts.
- **A low block still cuts its text** with the wider spacing. Ticking "Laajenna kaikki" shows it whole, so the
  test ticks it first; whether that is enough is question 3.
- **mutator on the whole of `src/`** with every test would have run for hours. It was run on `parse.ts`,
  `app.ts` and `cleaners.ts`, with the tests that need no browser, 35 seconds a mutant. The baseline of its
  first run on `app.ts` failed with "fetch failed: bad port" in two tests; why was not found, and run again it
  passed.

#### Not done

- No person reviewed anything. The changes were looked at in nine pictures of pages, in the dark theme.
- No test covers `ordering` in `fields.js`, the wait of the reload in `clock.js`, the text of loading in
  `menus.js`, or the marks that are not colours.
- An ended shift has no mark to the eye but its paler fill.
- A drag is not given up by letting go outside the grid.
- The chooser has no `aria-activedescendant`.
- An error of the times that the server finds is not tied to its field: the popup of the form is shut then.
- The year no longer fits a window 1440 by 900 px: a day is 24 px high, and the year scrolls in its frame.
- No requirement was drafted for what is new: the file of drafts that `AGENTS.md` names does not exist.
- The `coverage` command was run only by crapper and mutator.
- mutator was not run on `roster.ts`, `config.ts`, `customers.ts` and `shifts.ts`, where no site lies on a
  changed line, nor on the scripts of the browser.
- No test sends a change of an existing cleaner with unfit fields; a mutant of `changeOldCleaner` lives.
- The ten mutants missed in `parse.ts` were left: no requirement names the limits they change.

#### Questions

1. **The warning of a session.** It only warns. Should it offer a button that makes the session longer?
   Proposal: no, while a session lasts 20 hours.
2. **Ticking the checklist.** May the nine items in which nothing is left for a person (no audio or video, no
   motion, no help, and 3.1.1) be ticked in `ACCESSIBILITY.md` without a review? Proposal: yes, each with its
   reason. This is question 4 of 2026-12-02 01:30:43 again.
3. **The low block.** Is "Laajenna kaikki" enough for 1.4.12, or must a low block grow when its text does not
   fit? Proposal: enough, as the popup of the shift holds the same text.
4. **The ended block.** Should it get a mark that is not a colour, and which? Proposal: none; its place before
   the present hour tells it too.
5. **Requirements for what is new.** The warning, the skip link, the marked fields, Escape in a drag and in the
   chooser, and the page that scrolls as a whole in a small window have no requirement. Should requirements
   be written for them, and Requirements 40 and 271 be reworded for the small window?
6. **The year.** It now scrolls inside its frame in a window 900 px high. Is that acceptable, or should the
   months be laid out otherwise?

### 11:34:56: every requirement is drafted anew, and nine items of the checklist are ticked

#### What changed

- **Answers.** Of the questions of 10:47:39, in
  [what the accessibility audit found is mended](#104739-what-the-accessibility-audit-found-is-mended):
  the warning of a session gets no button that makes the session longer (1); the nine items of the checklist
  in which nothing is left for a person are ticked, each with its reason (2); "Laajenna kaikki" is enough for
  a low block under 1.4.12 (3); an ended shift gets no mark beyond its paler fill (4); a fresh draft of every
  requirement is to be written, with what is new (5); the year may scroll inside its frame (6).
- **`documentation/DRAFT_REQUIREMENTS.md`.** New: a draft of the whole of `REQUIREMENTS.md` as the program is.
  Requirements 0 to 321 keep their numbers. Eight are reworded: 40 and 271 (the top bar and the side panel
  scroll away in a window no wider and no higher than 40rem), 91 and 92 (110rem; they said 84rem, which no
  style sheet names), 301 (Escape closes the list of a chooser first), 310 (twenty hours), 319 (the loading
  anew waits for a popup and is left out after a field has been changed), and 47, which had no "will" (Rule
  28). Requirements 322 to 362 are new, under seven headings: the session, titles, the keyboard, refused
  forms, marks that are not colours, screen readers and small windows. Its notes list what differs, and how
  each requirement was checked.
- **`.github/ACCESSIBILITY.md`.** Nine items are ticked: 1.2.1 to 1.2.5, 1.4.2, 2.5.4 and 3.2.6, each ending
  with "Does not apply:" and why, and 3.1.1, which Test 287 checks in full.
- **Tests.** 350, unchanged.
- **Checked.** A script found the requirements of the draft numbered 0 to 362 without a gap, each with "will".
  `check-rules.sh` passes, and so do the 14 tests of the rules. The other tests were not run again: no file of
  the program or of the tests changed.
- **Documents.** `MAINTAINER.md`: the draft in the table of files and under the tests. `AGENTS.md`: the name of
  the draft. `TERMINOLOGY.md`: draft requirement. `DECISIONS.md`.
- **Replaced.** That what the program does beyond the requirements is drafted in `REQUIREMENTS-DRAFT.md`, of
  [2026-12-02 00:14:10](DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations):
  that file no longer exists, and the draft is now of every requirement.

#### How the request was read

- **"Fresh" and "all of the requirements"** were read as: one file with every requirement, each true of the
  program as it is. The numbers were kept, as 296 requirements are cited by tests under their numbers.
- **"Correct"** was read as true of the program and within Rules 27 to 30. Where a requirement names more than
  one thing it was left whole and listed in the notes: 21 requirements, among them 4, 44 and 293. Splitting
  them would move numbers, and their wording is the chief developer's.
- **"Anything new since the last requirement change"** was read as what the program does since the commit
  that last changed `REQUIREMENTS.md`: the changes of 10:47:39.
- **Contrast and the size of targets** were left out of the draft as qualities, not functions (Rule 30).

#### Not done

- 26 requirements that no test cites were checked by reading the views, style sheets and scripts only.
- 20 of the 41 new requirements are checked by no test; the notes of the draft name them.
- The accessibility tests still cite their success criterion and not the new draft requirements.
- The 193 mentions of "Draft N" in `TESTS.md` were left, though those requirements are in `REQUIREMENTS.md` now.
- `REQUIREMENTS.md` was not changed (Rule 2).

#### Questions

1. **Rule 27.** Should the 21 requirements that name more than one thing be split? The new parts would get new
   numbers, and the tests that cite them would follow. Proposal: leave them.
2. **Rule 30.** Should contrast and the size of targets be requirements? Proposal: no; the checklist and its
   tests hold them.
3. **"Draft N".** Should the tests that cite "Draft N" for a requirement now in `REQUIREMENTS.md` cite "Req. N",
   and the accessibility tests cite 322 to 362 once those are accepted? This is question 8 of 2026-12-02
   01:30:43 again.
4. **Todo tests and Rule 25.** Questions 5 and 6 of 2026-12-02 01:30:43 are still open: whether a test of a
   known fault may stay in the run marked todo, and whether Rule 25 should name success criteria.

### 13:36:10: tests cite requirements only, and no test is set aside

#### What changed

- **Answers.** Of the questions of 11:34:56, in
  [every requirement is drafted anew, and nine items of the checklist are ticked](#113456-every-requirement-is-drafted-anew-and-nine-items-of-the-checklist-are-ticked):
  the requirements that name more than one thing are left whole (1); contrast and the size of targets are no
  requirements (2); the tests cite "Req. N" where they cited "Draft N", and the accessibility tests cite the
  new requirements (3); todo tests are done away with (4). The other half of question 4, whether Rule 25
  should name success criteria, was not answered.
- **`REQUIREMENTS.md` was found changed.** It holds the draft of 11:34:56 whole, requirements 0 to 362, and
  `DRAFT_REQUIREMENTS.md` is gone. The documents were brought in step with that.
- **`TESTS.md`.** No purpose cites a draft any more: 193 mentions of "Draft N" are "Req. N", joined with the
  requirements a purpose already cited, as "(Req. 42, 97)". 21 accessibility tests cite a requirement of 322 to
  362 beside their success criterion, as "(WCAG 2.4.1; Req. 326)".
- **Todo tests.** The paragraph on them is out of `MAINTAINER.md` and the term out of `TERMINOLOGY.md`. No test
  was marked so any more.
- **Tests.** 350, unchanged; no test changed but in the purposes of `TESTS.md`.
- **Checked.** `npm run check` passes. `npm test`: 350 tests, all pass. `check-rules.sh` passes. A search of the
  tracked files outside the log finds no todo test, and "Draft" with a number only where `DECISIONS.md` says
  what was replaced.
- **Documents.** `TESTS.md`: the purposes named above. `MAINTAINER.md`: the table of files, the paragraph on what
  a test cites, and the paragraph on todo tests taken out. `AGENTS.md`: what a test cites, in place of the file
  of drafts. `TERMINOLOGY.md`: draft requirement and todo test are taken out. `DECISIONS.md`.
- **Replaced.** That every requirement is drafted in `DRAFT_REQUIREMENTS.md`, of 11:34:56 above. That a test of
  a known fault is a todo test, of [2026-12-02 01:30:43](DEVLOG3.md#013043-accessibility-is-tested). That a test cites a
  draft as "Draft 125", of
  [2026-12-02 00:14:10](DEVLOG3.md#001410-drafts-of-requirements-tests-in-a-browser-rules-for-the-database-and-the-code-and-migrations).

#### How the request was read

- **"Get rid of todo tests"** was read as: no test is marked todo, and the documents no longer describe such
  a test. Nothing in the tests or the rules stops one from being written.
- **Which requirement an accessibility test cites** was chosen by what the test checks. Test 304 cites both 349
  and 350, as the block it reads says its state and its kind in one text.

#### Not done

- 30 accessibility tests cite a success criterion alone: no requirement covers what they check.
- 19 of requirements 322 to 362 are cited by no test, and 26 of requirements 0 to 321, as before.

#### Questions

1. **Rule 25.** 30 accessibility tests cover a success criterion and no requirement. Should Rule 25 name
   success criteria as a purpose of a test, or should requirements be written for what those tests check?

### 13:40:31: four sections of the log are rewritten, and the checklist is the one document of accessibility

#### What changed

- **Why.** Four sections of the log spoke of a working file that is not part of the repository, and it was
  decided that no tracked file is to speak of it.
- **The log.** The sections of 2026-12-02 01:30:43 and of 2026-12-03 10:47:39, 11:34:56 and 13:36:10 were
  rewritten: what they said of that file was taken out, with the four questions about it. The questions after
  those were renumbered, and so were the answers that cite them by number. The headings of 01:30:43, 10:47:39
  and 13:36:10 became shorter. Nothing else in those sections was changed.
- **One document.** `.github/ACCESSIBILITY.md`, the checklist, is the one document of accessibility.
- **`DECISIONS.md`.** 24 links follow the three headings, and the decision on the documents of
  accessibility says the above.
- **Rules.** `AGENTS.md` forbids rewriting an earlier section of the log. That was set aside this once, as was
  asked for; the rule stands.
- **Tests.** 350, unchanged.
- **Checked.** A search of the tracked files for the name of the file, and for the words the log used of it,
  finds nothing. A script followed the 247 links of `DECISIONS.md` and of this part of the log to a heading
  of the log: all but two lead to a heading that exists, and those two were broken before, see Not done.
  `check-rules.sh` passes. The tests were not run again: only the log and `DECISIONS.md` changed.
- **Documents.** `DECISIONS.md`.

#### Not done

- The file itself was not touched.
- Two links of 2026-12-01 in this part, to the section of 12:00:57 in part 2, lack the time of that heading
  and lead nowhere. They were left: those sections were not among the ones to rewrite.

### 13:52:51: what is unassigned in a schedule has a dashed red frame

#### What changed

- **Why.** An unassigned shift was told from an assigned one by its fill, and in a block by the word "Avoin";
  the count of a folded cell and a day of a year had the fill alone. A dashed red frame was asked for, to tell
  an unassigned shift further and to meet WCAG 1.4.1.
- **The frame.** In `public/grid.css`, whatever has the class `open` in a grid, in a year or in the legend has
  an `outline` of 2px, dashed, in `--danger`, drawn inside its box: a block, the count of a folded cell, the
  number of unassigned shifts of a day of a month and of a month of a year, a day of a year, and the item of
  the legend. A count that has focus shows the mark of focus in its place.
- **The frame of an ongoing shift** is a `box-shadow`, 2px in `--edge` as before, and no longer an `outline`,
  so that a shift that is both ongoing and unassigned shows both frames. On a customer page it now runs
  inside the stripe of the kind of shift, where it ran over it.
- **Tests.** 351, up from 350. New: Test 337, an accessibility test, reads the `outline-style` of an unassigned
  block of the week. The tests of the rules, 337 to 350 before, are 338 to 351.
- **Checked.** Test 337 was written first and seen to fail, with `none` where `dashed` was expected, then to
  pass with the frame. `npm run check` passes. `npm test`: 351 tests, all pass. `check-rules.sh` passes;
  `grid.css` has 398 lines of code. The week, the day, the month, the year and two customer pages were looked
  at in pictures in both themes, and the folded week in a window 640 px wide. In that window and in one 320
  px wide the probe `unmarked` found no control without a mark of focus. dryer at 0.8 on `src/`,
  `public/scripts/` and `tests/`: nothing.
- **Documents.** `TESTS.md`: Test 337, and the numbers of 338 to 351. `MAINTAINER.md`: a point on what is
  unassigned, and three numbers of tests. `AGENTS.md`: Test 340. `TERMINOLOGY.md`: frame. `DECISIONS.md`.

#### How the request was read

- **"Red"** was read as `--danger`, the red of `style.css` in both themes. The colour of unassigned, `--open`,
  is rust in the light theme and orange in the dark one.
- **"Unassigned shift slot"** was read as the block of an unassigned shift. The frame was also given to
  everything else that the fill marks as unassigned: the legend shows one mark for all of it, and the count of
  a folded cell and a day of a year were the places where the colour was the only mark.
- **"In schedule"** was read as every page with a grid; the week of a customer page uses the same class.
- **"Compliant"** was not read as leave to tick item 1.4.1 of `ACCESSIBILITY.md`: the item is about the whole
  interface and is checked by a person.

#### Decisions where rules met each other

- **Rule 13 and `grid.css`.** The file had 393 lines of code. The frame is one rule of six lines, and the frame
  of an ongoing shift became one line shorter.
- **Rule 2 and a new mark.** No requirement asks for the frame, and `REQUIREMENTS.md` was not changed. Test 337
  cites its success criterion; question 3 proposes a requirement.

#### Not done

- No shift both ongoing and unassigned was seen in a picture.
- Test 337 checks a block only. No test checks the frame of a count, of a day of a year or of the legend.
- Item 1.4.1 of the checklist was not ticked.
- crapper and mutator were not run: the change is in a style sheet, which they do not read, and in one test.

#### Questions

1. **The colour of the frame.** `--danger` was taken for "red". Should the frame have the colour of unassigned,
   `--open`, instead? It is one word in `grid.css`.
2. **The year.** Days with unassigned shifts that stand side by side have their frames side by side, which is
   busy to the eye. Should a day of a year keep the frame? Proposal: keep it; there the colour was the only
   mark.
3. **A requirement.** Proposal for `REQUIREMENTS.md`: "An unassigned shift will have a dashed frame on the
   schedule of the supervisor." Test 337 would then cite it beside WCAG 1.4.1.

### 14:02:54: in the dark theme the fills of unassigned and of ended stand out from the page

#### What changed

- **Why.** In the dark theme the fill of unassigned had a contrast of 1.57 with the page and the fill of ended
  1.26, where WCAG 1.4.11 asks for 3. Colours that meet it in the dark theme were asked for.
- **The fills** have names of their own in `public/style.css`, `--open-fill` and `--ended-fill`. In the light
  theme each is the mix it was. In the dark theme unassigned is `#906f57` and ended `#737586`: unassigned has
  3.60 with the page, 3.06 with the column of today, and white text 4.57 on it; ended has 3.62, 3.08 and 4.55.
  `public/grid.css` takes the two fills from those names.
- **A link on one of the two fills** is white in the dark theme, by one rule in `grid.css`: the blue of a link
  would have 2.46 on them, under the 4.5 of WCAG 1.4.3. In the light theme it is blue as before.
- **`grid.css`.** Its two rules for `.chip` alone are one, which keeps the file at 399 lines of code.
- **Tests.** 352, up from 351. New: Test 338, an accessibility test, asks the new probe `dim` of
  `tests/support/audit.js` for every fill of `audit.fills` in `tests/support/setup.json` that has less than 3
  with what lies behind it, on every page in the dark theme. The tests of the rules, 338 to 351 before, are
  339 to 352.
- **Checked.** Test 338 was written first and seen to fail, naming 16 fills, then to pass with the
  new colours; Tests 317 and 318, of text in both themes, pass. `npm run check` passes. `npm test`: 352 tests,
  all pass. `check-rules.sh` passes. The week, the month, the year, a customer page and a cleaner page were
  looked at in pictures in both themes. dryer at 0.8 on `src/`, `public/scripts/` and `tests/`: nothing.
- **Documents.** `TESTS.md`: Test 338, and the numbers of 339 to 352. `MAINTAINER.md`: a point on the two fills,
  the names of the fills, and three numbers of tests. `AGENTS.md`: Test 341. `DECISIONS.md`: the decision, and
  28 links that follow the day to this part. This part of the log is new: the day 2026-12-03 was moved
  into it whole from part 3, which would have passed 1000 lines, and 4 links of the day lead back to
  part 3.

#### How the request was read

- **"Compliant to 1.4.11"** was read as a contrast of 3 or more between a fill and what lies right behind it:
  the page, and the column of today.
- **"Colour codes"** was read as the colours of the two fills. `--open`, the colour of the word "Avoin" in the
  overview, was left: it has over 9 with the page.
- **"In dark mode"** was read as leave the light theme as it is.
- **The room for a colour** is small: under a luminance of 0.175 a fill has less than 3 with the column of
  today, and over 0.183 white text has less than 4.5 on it. Both colours lie between.

#### Not done

- The light theme was not changed: there the fill of unassigned has 1.40 with the page and that of ended 1.18.
- The fill of a coming shift that is assigned was not changed: 1.48 with the page in the dark theme.
- An ended shift in the cell of an absence was not measured; by reckoning it has about 1.9 with that cell.
- The dashed frame and the frame of an ongoing shift have about 2.4 with the new fills, and over 8 with the
  page outside them.
- No block that is ended and assigned was on a page looked at; the item of the legend was.
- Item 1.4.11 of the checklist was not ticked: it is about the whole interface and is checked by a person.
- crapper and mutator were not run: the change is in two style sheets, a probe and one test.
- The questions of 13:52:51 are still open.

#### Questions

1. **The light theme.** Should the two fills reach 3 with the page there as well? They would be much darker
   than now, with white text on them.
2. **The other fills.** Should the fill of a coming, assigned shift reach 3 as well, in the dark theme or in
   both? It tells no state by itself: it is the fill a block has when nothing is to be told.

### 14:11:53: the dark fills of unassigned and of ended are as dark as the page allows

#### What changed

- **Why.** White text on the two fills of 14:02:54 had 4.6, which was found too low to read well. Darker fills
  were asked for, with both the contrast of the fill and that of the text kept good.
- **The limit.** The two pull against each other: on this page a fill with exactly 3 against the page leaves
  white text 5.5 at most, and each step darker for the text takes contrast from the fill. Three ways were put
  as a question, and the one chosen was to darken the fills to that limit.
- **The fills.** In the dark theme `--open-fill` is `#806453` and `--ended-fill` `#67697b` in
  `public/style.css`; they were `#906f57` and `#737586`. Unassigned has 3.03 with the page and white text 5.43
  on it, ended 3.04 and 5.41. In the column of today, which is lighter than the page, both have 2.6; they had
  3.1. That was named with the choice.
- **Tests.** 352, unchanged in number. Changed: the probe `dim` of Test 338 measures a fill against the page,
  the ground of `main`, and no longer against what lies right behind it.
- **Checked.** With the fill of unassigned made darker still on purpose, `#7a5f50`, Test 338 failed and named
  six fills; the colour was put right. `npm run check` passes. `npm test`: 352 tests, all pass, Tests 317 and
  318 of the text among them. `check-rules.sh` passes. The week, the month and a customer page were looked at
  in pictures in the dark theme.
- **Documents.** `TESTS.md`: the expectation of Test 338. `MAINTAINER.md`: the point on the two fills.
  `DECISIONS.md`.
- **Replaced.** The colours `#906f57` and `#737586`, and that each has 3 or more with the column of today, of
  [in the dark theme the fills of unassigned and of ended stand out from the page](#140254-in-the-dark-theme-the-fills-of-unassigned-and-of-ended-stand-out-from-the-page).

#### Not done

- No test was written first: no criterion asks for more than 4.5 for text, which Test 318 already checks.
- In the column of today the two fills have less than 3 in the dark theme, and Test 338 no longer measures it.
- The light theme, the fill of a coming shift and the frames on the fills are as they were at 14:02:54.
- crapper and mutator were not run: two colours and a probe of the tests changed.
- The questions of 13:52:51 and of 14:02:54 are still open.
