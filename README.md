[![GitHub last commit](https://img.shields.io/github/last-commit/cnordenb/tyovuoroapuri)](#)
[![language](https://img.shields.io/badge/language-TypeScript-FFFF00)](#)
[![accessibility](https://img.shields.io/badge/accessibility-WCAG_2.2_AAA-A5FFCA)](https://www.w3.org/TR/WCAG22/)
[![license](https://img.shields.io/badge/license-MIT-007FFF)](LICENSE)
[![testing](https://img.shields.io/badge/testing-yes-C3FF00)](documentation/TESTS.md)
[![maintainable](https://img.shields.io/badge/maintainable-yes-00FF72)](documentation/MAINTAINER.md)

# Työvuoroapuri

## Description

A work shift management system for a cleaning firm. The supervisor assigns cleaners to the shifts of customers, and
each cleaner sees their own shifts. A demo prototype that holds fabricated data only.

## Usage

Use the demo login which was provided to you (if you don't have a login you can have read-only access to the entire site with username *testguest* (no password)).

This website contains no real personal information. All person details are fabricated.

Things to try:

- A cleaner has called in sick for tomorrow. Go to the shift they have tomorrow in Työvuoroapuri and assign a different cleaner.
- A cleaner has requested and gotten vacation approved for a week next month. Go to their page in Työvuoroapuri and register a absence for the last week of next month.
- A customer has called in and wants a specific shift next week moved up to one day before because they're having a party all day. Go to their page in Työvuoroapuri and reschedule the shift in their schedule.
- A cleaner reported difficulties reaching a certain area of the home that the customer wants clean but managed a solution. Go to the customer's page in Työvuoroapuri (either via search in customers or via the cleaner's schedule) and add a note of it for future reference.
- A customer has requested they be assigned two cleaners instead of one. Go to the customer's page in Työvuoroapuri and assign another regular cleaner.
- You need to get ahold of a cleaner. Find their page in Työvuoroapuri to see their phone number.

## Local setup

Työvuoroapuri needs [Node.js](https://nodejs.org) 22.18 or newer, its one package (`npm ci --ignore-scripts`), a
[PostgreSQL](https://www.postgresql.org) 17 database at the address `database` of `config/app.json`, and a seed
file: `seed/demo.json`, the fabricated demo data that fills an empty database. That file holds the usernames and
passwords of the demo accounts, so it is not in this repository, and the program does not start without it.

To try the program without the demo data, make a seed file of your own from the small one that the tests use. It has
the same form, with one supervisor, three cleaners and three customers. In the project's folder:


```
mkdir seed
cp tests/support/fixture.json seed/demo.json
```

Change the passwords in your copy, as those of the tests' file are public. Then:

```
npm start
```

The first start makes the tables of the database and fills them from `seed/demo.json`, which takes about a
minute with the demo data of 15,100 customers. Then open
<http://127.0.0.1:8317/työvuoroapuri> in a browser and sign in with a username and password of the seed file: the
supervisor's is under `supervisors`, each cleaner's under `cleaners`. In the database the passwords are kept only as
hashes. The username `testguest` signs in with no password: it sees what the supervisor sees and changes nothing.

- **The schedule** is the first page after signing in. It lays the shifts out by time: a day by hour and city,
  a week by hour and day, a month by week and day, each shift under its address. It opens on today and can be
  browsed to other days, weeks and months. A cleaner sees only their own shifts there.
- **The supervisor** has a page of customers, with the customers whose next shift lacks cleaners first, and a
  page of cleaners. Both lists are searched while typing, narrowed to a city, and sorted by clicking a column
  heading. A customer's page and a cleaner's page each show the shifts of a week as a grid, from 08:00 to
  18:00, each shift over its hours, and a note about that person. A grid too full for the window shows how
  many shifts each hour holds, and a click on a row shows them. On a customer's page one-off and recurring
  shifts have a colour each; a shift is added by clicking a slot of the week or dragging over several, and
  changed, assigned and removed in a popup, the cleaner picked from a list that is searched by name; the
  recurring shifts stand at the left, and can be changed too. A cleaner has the cities they work in, and is
  assigned only there; their absences stand at the right and are red on their week, and one is added by
  clicking or dragging over days of a month. Removing anything asks first.
- **A cleaner** has a page that lists the shifts assigned to them, and sees nothing else.
- **The top bar** stays in place, shows the date and time, and marks the page the user is on; the page itself
  never scrolls.
- **Dates** are written as DD.MM.YYYY in every language.
- **The language**, Finnish, Swedish or English, is chosen at the top of every page and remembered for the account.
- **The theme**, light or dark, is chosen beside it; left on automatic, it follows the setting of the browser or system.

To run it on a server of your own, see [MAINTAINER.md](documentation/MAINTAINER.md).

## Contributing

Anyone is welcome to open an [issue](https://github.com/cnordenb/tyovuoroapuri/issues) to submit a bug report or
suggest a new feature. Alternatively, you may fork or copy the repository and take it in any direction you wish.

If you wish to contribute work into this repository, please consult [CONTRIBUTING.md](.github/CONTRIBUTING.md) before any commits or pull requests.

## Maintaining

To keep Työvuoroapuri working and up to date, see [MAINTAINER.md](documentation/MAINTAINER.md).

## Acknowledgements

Development of Työvuoroapuri was accelerated with Claude Fable 5.2.

The font is [Nunito Sans](https://github.com/google/fonts/tree/main/ofl/nunitosans) by the Nunito Sans Project
Authors, under the SIL Open Font License in [OFL.txt](public/fonts/OFL.txt).

The database is reached through [Postgres.js](https://github.com/porsager/postgres), released under the Unlicense.
