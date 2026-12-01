# Tests

This project strives to have sensible testing. The goal is not to have 100% test coverage but to have tests which _sufficiently_ ensure the functional completeness, functional correctness, maintainability, and accessibility of Työvuoroapuri. For more guidelines on software quality and accessibility, see [ISO/IEC 25010:2011](https://cdn.standards.iteh.ai/samples/35733/2ca18b477b7845a5b8cae39d6de0c098/ISO-IEC-25010-2011.pdf), [ISO/IEC 25010:2023](https://cdn.standards.iteh.ai/samples/78176/13ff8ea97048443f99318920757df124/ISO-IEC-25010-2023.pdf) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

This document lists each test, its purpose, and in which test file it resides. This document is an effort to mitigate redundant tests and ensure test quality. It is intended as an aid in the trouble-shooting of potential false positives.

Test descriptions must remain brief and parameters (eg. Purpose) may not exceed 120 characters. Tests are ordered in order of their execution.

The test report names each test by its number here, such as "Test 15 failed": a test's number is its place in the order
the tests run. So when a test is added, removed or moved, renumber this document to match.

<!--
Each test has an entry of this form, after the table of contents, in the order the tests run:

## Test N

### File residence:
`path/to/test_file`, lines 24-26

### Purpose:
Verify that ... (Req. 3, 4).

### Assertion expectation:
What must hold for the test to pass.
-->

## Table of contents per category

Functional completeness & correctness tests:

- [Test 1](#test-1): right username and password sign in
- [Test 2](#test-2): wrong password does not sign in
- [Test 3](#test-3): signed-out visitor sent to the sign-in page
- [Test 4](#test-4): cleaner cannot open a supervisor page
- [Test 5](#test-5): every page offers the three languages
- [Test 6](#test-6): chosen language remembered for the account
- [Test 7](#test-7): cleaner sees own shifts
- [Test 8](#test-8): supervisor adds a cleaner
- [Test 9](#test-9): supervisor changes a cleaner
- [Test 10](#test-10): supervisor removes a cleaner
- [Test 11](#test-11): supervisor adds an absence
- [Test 12](#test-12): supervisor removes an absence
- [Test 13](#test-13): customer page shows upcoming shifts
- [Test 14](#test-14): shift states cleaners needed
- [Test 15](#test-15): supervisor assigns a cleaner
- [Test 16](#test-16): supervisor reassigns a shift
- [Test 17](#test-17): overlapping shift blocks assignment
- [Test 18](#test-18): absence blocks assignment
- [Test 19](#test-19): supervisor adds a one-off shift
- [Test 20](#test-20): supervisor adds a weekly recurring shift
- [Test 21](#test-21): recurring shift goes on as time passes
- [Test 22](#test-22): supervisor changes a shift
- [Test 23](#test-23): supervisor removes a shift
- [Test 24](#test-24): supervisor adds a customer
- [Test 25](#test-25): supervisor changes a customer
- [Test 26](#test-26): supervisor removes a customer
- [Test 27](#test-27): Swedish has every text
- [Test 28](#test-28): English has every text
- [Test 29](#test-29): every text key of the views exists
- [Test 30](#test-30): no view holds text of its own
- [Test 31](#test-31): customers page shows every customer
- [Test 32](#test-32): one row for each customer
- [Test 33](#test-33): unassigned customers first
- [Test 34](#test-34): row shows customer since
- [Test 35](#test-35): row shows time of the next upcoming shift
- [Test 36](#test-36): row shows status of the next upcoming shift
- [Test 37](#test-37): shift short of cleaners is unassigned
- [Test 38](#test-38): row opens the customer's page
- [Test 39](#test-39): a week shows the hours 08:00 to 18:00

Accessibility tests:

Maintainability tests:

- [Test 40](#test-40): no comments in the code
- [Test 41](#test-41): no function over 60 lines
- [Test 42](#test-42): no data in the code

## Test 1

### File residence:
`tests/access.test.ts`, lines 11-15

### Purpose:
Verify that the right username and password sign a user in (Req. 7).

### Assertion expectation:
Sending the supervisor's username and password to the sign-in page redirects to the landing page.

## Test 2

### File residence:
`tests/access.test.ts`, lines 17-21

### Purpose:
Verify that a username with a wrong password does not sign a user in (Req. 7).

### Assertion expectation:
Sending the supervisor's username with another password answers 422, the sign-in page again.

## Test 3

### File residence:
`tests/access.test.ts`, lines 23-27

### Purpose:
Verify that a signed-out visitor is shown only the sign-in page (Req. 8).

### Assertion expectation:
A signed-out request for the landing page redirects to `/signin`.

## Test 4

### File residence:
`tests/access.test.ts`, lines 29-35

### Purpose:
Verify that a cleaner cannot open supervisor pages (Req. 10).

### Assertion expectation:
A cleaner's request for the page of a customer answers 403.

## Test 5

### File residence:
`tests/access.test.ts`, lines 37-46

### Purpose:
Verify that every page offers a choice between Finnish, Swedish and English (Req. 30).

### Assertion expectation:
One page of every kind reached by links, signed out, as a cleaner and as the supervisor, has the three buttons.

## Test 6

### File residence:
`tests/access.test.ts`, lines 48-56

### Purpose:
Verify that the chosen language is remembered for the user's account (Req. 31).

### Assertion expectation:
After a language is chosen, signing in again without any cookie gives a page in that language.

## Test 7

### File residence:
`tests/cleaners.test.ts`, lines 12-21

### Purpose:
Verify that a cleaner sees a list of the shifts assigned to them (Req. 9).

### Assertion expectation:
The cleaner's page `/myshifts` lists exactly the customers whose upcoming shifts the fixture gives that cleaner.

## Test 8

### File residence:
`tests/cleaners.test.ts`, lines 23-28

### Purpose:
Verify that the supervisor can add a cleaner (Req. 27).

### Assertion expectation:
The list of cleaners has one row more after the form of a new cleaner is sent.

## Test 9

### File residence:
`tests/cleaners.test.ts`, lines 30-36

### Purpose:
Verify that the supervisor can change a cleaner (Req. 28).

### Assertion expectation:
The cleaner's page shows the new email after the change form is sent.

## Test 10

### File residence:
`tests/cleaners.test.ts`, lines 38-44

### Purpose:
Verify that the supervisor can remove a cleaner (Req. 29).

### Assertion expectation:
The list of cleaners has one row fewer after the remove form on the page that changes the cleaner is sent.

## Test 11

### File residence:
`tests/cleaners.test.ts`, lines 46-53

### Purpose:
Verify that the supervisor can add an absence of a cleaner as a range of dates (Req. 22).

### Assertion expectation:
The cleaner's page lists one absence more after a first and a last date are sent.

## Test 12

### File residence:
`tests/cleaners.test.ts`, lines 55-60

### Purpose:
Verify that the supervisor can remove an absence (Req. 23).

### Assertion expectation:
The cleaner's page lists one absence fewer after the absence's remove form is sent.

## Test 13

### File residence:
`tests/customer.test.ts`, lines 37-40

### Purpose:
Verify that a customer page lists the upcoming shifts of the customer (Req. 11).

### Assertion expectation:
The first customer's page shows as many upcoming shifts as the fixture gives it shifts that are not in the past.

## Test 14

### File residence:
`tests/customer.test.ts`, lines 42-45

### Purpose:
Verify that a shift states how many cleaners it needs (Req. 16).

### Assertion expectation:
The "needed" cells of the second customer's page equal the `cleaners_needed` of its shifts in the fixture.

## Test 15

### File residence:
`tests/customer.test.ts`, lines 47-52

### Purpose:
Verify that the supervisor can assign a cleaner to a shift on the customer page (Req. 6).

### Assertion expectation:
After the assign form is sent with a free cleaner, the shift's "assigned" list holds that cleaner's name.

## Test 16

### File residence:
`tests/customer.test.ts`, lines 54-60

### Purpose:
Verify that the supervisor can reassign a shift to another cleaner on the customer page (Req. 6).

### Assertion expectation:
After the form of the held seat is sent with another cleaner, the "assigned" list holds only the new cleaner.

## Test 17

### File residence:
`tests/customer.test.ts`, lines 62-68

### Purpose:
Verify that a cleaner is not assignable to a shift that overlaps another shift of theirs (Req. 20).

### Assertion expectation:
After the assign form is sent with such a cleaner, the "assigned" list still holds only the earlier cleaner.

## Test 18

### File residence:
`tests/customer.test.ts`, lines 70-76

### Purpose:
Verify that a cleaner is not assignable to a shift during an absence of theirs (Req. 21).

### Assertion expectation:
After the assign form is sent with a cleaner absent that day, the shift's "assigned" list is still empty.

## Test 19

### File residence:
`tests/customer.test.ts`, lines 78-83

### Purpose:
Verify that the supervisor can add a one-off shift to a customer (Req. 12).

### Assertion expectation:
The customer's page shows one upcoming shift more after the form of one of its slots is sent.

## Test 20

### File residence:
`tests/customer.test.ts`, lines 85-89

### Purpose:
Verify that the supervisor can add a weekly recurring shift to a customer (Req. 13).

### Assertion expectation:
A shift changed with "repeat" gives one recurring shift in this week and each week up to the horizon, none after.

## Test 21

### File residence:
`tests/customer.test.ts`, lines 91-97

### Purpose:
Verify that a weekly recurring shift goes on being made as time passes (Req. 13).

### Assertion expectation:
A week later it shows one in that week and in each week up to the new horizon, and none after it.

## Test 22

### File residence:
`tests/customer.test.ts`, lines 99-104

### Purpose:
Verify that the supervisor can change a shift (Req. 14).

### Assertion expectation:
The customer's first upcoming shift shows the new start time after its form of changes is sent.

## Test 23

### File residence:
`tests/customer.test.ts`, lines 106-111

### Purpose:
Verify that the supervisor can remove a shift (Req. 15).

### Assertion expectation:
The customer's page shows one upcoming shift fewer after the shift's remove form is sent.

## Test 24

### File residence:
`tests/customer.test.ts`, lines 113-118

### Purpose:
Verify that the supervisor can add a customer (Req. 24).

### Assertion expectation:
The overview has one row more after the form of a new customer is sent.

## Test 25

### File residence:
`tests/customer.test.ts`, lines 120-125

### Purpose:
Verify that the supervisor can change a customer (Req. 25).

### Assertion expectation:
The customer's page shows the new address after the change form is sent.

## Test 26

### File residence:
`tests/customer.test.ts`, lines 127-132

### Purpose:
Verify that the supervisor can remove a customer (Req. 26).

### Assertion expectation:
The overview has one row fewer after the remove form on the page that changes the customer is sent.

## Test 27

### File residence:
`tests/locales.test.ts`, lines 29-31

### Purpose:
Verify that Työvuoroapuri is fully localised to Swedish (Req. 0).

### Assertion expectation:
The keys of `locales/sv.json` are exactly the keys of `locales/fi.json`.

## Test 28

### File residence:
`tests/locales.test.ts`, lines 33-35

### Purpose:
Verify that Työvuoroapuri is fully localised to English (Req. 0).

### Assertion expectation:
The keys of `locales/en.json` are exactly the keys of `locales/fi.json`.

## Test 29

### File residence:
`tests/locales.test.ts`, lines 37-40

### Purpose:
Verify that every text the views ask for exists, so no page lacks a text (Req. 0).

### Assertion expectation:
Every `{{t key}}` in `views/` names a key of `locales/fi.json`, or the start of keys where its end varies.

## Test 30

### File residence:
`tests/locales.test.ts`, lines 42-45

### Purpose:
Enforce that views hold no text of their own, so every text is localised (Req. 0, Rule 31).

### Assertion expectation:
With its tags and `{{...}}` taken out, no file in `views/` has a letter left.

## Test 31

### File residence:
`tests/overview.test.ts`, lines 19-22

### Purpose:
Verify that the supervisor sees an overview of customers, which is now on the customers page (Req. 1).

### Assertion expectation:
Every customer of the fixture starts a row of the overview on the supervisor's page `/customers`.

## Test 32

### File residence:
`tests/overview.test.ts`, lines 24-26

### Purpose:
Verify that the overview is a list with one customer per row (Req. 3).

### Assertion expectation:
The overview has as many rows as the fixture has customers.

## Test 33

### File residence:
`tests/overview.test.ts`, lines 28-31

### Purpose:
Verify that the overview is sorted by whether a cleaner has been assigned (Req. 2).

### Assertion expectation:
In the order of the rows, no assigned customer comes before an unassigned one.

## Test 34

### File residence:
`tests/overview.test.ts`, lines 33-36

### Purpose:
Verify that a customer entry in the overview includes customer since (Req. 4).

### Assertion expectation:
The first customer's row holds its `customer_since` of the fixture, written as DD.MM.YYYY.

## Test 35

### File residence:
`tests/overview.test.ts`, lines 38-41

### Purpose:
Verify that the time of shift in the overview is that of the next upcoming shift (Req. 4, 18).

### Assertion expectation:
The first customer's row holds the start time of its first shift that is not in the past.

## Test 36

### File residence:
`tests/overview.test.ts`, lines 43-45

### Purpose:
Verify that the status in the overview is that of the next upcoming shift (Req. 4, 19).

### Assertion expectation:
The first customer's row ends in the text for assigned, although a later shift of it has no cleaner.

## Test 37

### File residence:
`tests/overview.test.ts`, lines 47-49

### Purpose:
Verify that a shift counts as assigned only when it has the number of cleaners it needs (Req. 17).

### Assertion expectation:
The second customer's row ends in the text for unassigned: its shift needs 2 cleaners and has 1.

## Test 38

### File residence:
`tests/overview.test.ts`, lines 51-55

### Purpose:
Verify that the supervisor can click a customer entry to open its page (Req. 5).

### Assertion expectation:
Following the link of the first customer's row gives a page that holds that customer's address.

## Test 39

### File residence:
`tests/periods.test.ts`, lines 8-11

### Purpose:
Verify that a schedule with time of day slots shows 08:00 to 18:00 (Req. 47).

### Assertion expectation:
A week without shifts has exactly the ten rows 08:00, 09:00 and so on to 17:00, whose slot ends at 18:00.

## Test 40

### File residence:
`tests/rules.test.ts`, lines 51-56

### Purpose:
Enforce that the code has no comments (Rule 10).

### Assertion expectation:
No `.ts` file in `src/` or `tests/` has a comment, and no `.sql`, `.html` or `.css` file a comment mark.

## Test 41

### File residence:
`tests/rules.test.ts`, lines 58-61

### Purpose:
Enforce that no function exceeds 60 lines of code (Rule 11).

### Assertion expectation:
No function in a `.ts` file of `src/` or `tests/` spans more than 60 lines; the failure names the file.

## Test 42

### File residence:
`tests/rules.test.ts`, lines 63-65

### Purpose:
Enforce that no text, SQL or HTML stands in the code (Rule 31).

### Assertion expectation:
No string in a `.ts` file of `src/` or `tests/` holds two words or a letter outside ASCII.
