[![GitHub last commit](https://img.shields.io/github/last-commit/cnordenb/tyovuoroapuri)](#)
[![language](https://img.shields.io/badge/language-TypeScript-3178C6)](#)
[![accessibility](https://img.shields.io/badge/accessibility-WCAG_2.2_A-A5FFCA)](https://www.w3.org/TR/WCAG22/)
[![license](https://img.shields.io/badge/license-MIT-007FFF)](LICENSE)
[![testing](https://img.shields.io/badge/testing-yes-C3FF00)](documentation/TESTS.md)
[![maintainable](https://img.shields.io/badge/maintainable-yes-00FF72)](documentation/MAINTAINER.md)

# Työvuoroapuri

## Description

A work shift management system for a cleaning firm. The supervisor assigns cleaners to the shifts of customers, and
each cleaner sees their own shifts. A demo prototype that holds fabricated data only.

## Usage

https://nordenbrink.fi/työvuoroapuri

Use the demo login which was provided to you (if you don't have a login you can have read-only access to the entire site with username *testguest* (no password)).

The website contains no real personal information. All person details are fabricated.

Things to try:

- A cleaner has called in sick for tomorrow. Go to the shift they have tomorrow in Työvuoroapuri and assign a different cleaner.
- A cleaner has requested and gotten vacation approved for a week next month. Go to their page in Työvuoroapuri and register a absence for the last week of next month.
- A customer has called in and wants a specific shift next week moved up to one day before because they're having a party all day. Go to their page in Työvuoroapuri and reschedule the shift in their schedule.
- A cleaner reported difficulties reaching a certain area of the home that the customer wants clean but managed a solution. Go to the customer's page in Työvuoroapuri (either via search in customers or via the cleaner's schedule) and add a note of it for future reference.
- A customer has requested they be assigned two cleaners instead of one. Go to the customer's page in Työvuoroapuri and assign another regular cleaner.
- You need to get ahold of a cleaner. Find their page in Työvuoroapuri to see their phone number.

## How it works


Demo setup: [available](https://nordenbrink.fi/työvuoroapuri) as a path on my portfolio site nordenbrink.fi. Backend+frontend served from an old Raspberry Pi 3B+ with a 8gb SD card connected to my router. The pi has Linux running nginx and hosts the site with TLS and HTTPS via Cloudflare Tunnel. CI/CD via Forgejo.

### Tech stack

- **TypeScript**, run as it is by **Node.js** 22, with no build step; the TypeScript compiler only checks the types.
- **PostgreSQL** 17, reached through [Postgres.js](https://github.com/porsager/postgres), the one package the program
  runs with. Node's own `node:http` is the web server.
- **HTML and CSS**, with seven small scripts in plain JavaScript, and no framework.
- **Tests** with `node:test`; those of the browser and of accessibility (WCAG 2.2) run in a headless Chrome.

### Frontend and backend

The server builds every page. It finds the session of a request, checks that the address allows that account, runs
the SQL statements of `sql/queries/`, and fills an HTML template of `views/` with the texts of `locales/` in Finnish,
Swedish or English. Every change is a form sent to the server, which then sends the browser back to a page.

The scripts in the browser make that quicker to use: they run the clock and warn before a session ends, search a
list while typing (by fetching the same page and swapping the list), let shifts and absences be drawn by dragging,
fit a full grid to the window, and search the cleaners offered for a shift. The popups are HTML's own dialogs.

The database guards the facts itself: a trigger refuses a cleaner who is absent or already busy, an absence frees
the cleaner's shifts, and keys and constraints keep everything else whole. Weekly recurring shifts are written out
as dated shifts some weeks ahead, each then assigned on its own.

### Privacy and security

- **Passwords** are stored only as salted scrypt hashes. The guest account, `testguest`, has none and can change
  nothing.
- **Sessions** are a random value in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie; the database stores only its
  hash, and a session ends after 20 hours. Every form carries a token of its session. After five wrong passwords
  in 15 minutes a username is locked for a while.
- **Every address** names who may open it: anyone, any signed-in user, the supervisor and the guest, or the
  supervisor alone. Everything that changes data is the supervisor's alone.
- **Every value** reaches SQL as a bound parameter, and what a request sends is checked where it comes in.
- **Nothing is loaded from other sites:** no fonts, scripts or analytics. The Content Security Policy allows the
  site's own files only. The only cookies are the session, the language and the theme.
- **The server** listens on the computer itself only; on nordenbrink.fi it is reached through nginx and a
  Cloudflare Tunnel.

### Accessibility

Työvuoroapuri is tested for accessibility with WCAG 2.2 standard for level AA. It was confirmed by human verification on 3.12.2026 to be compliant at level A.

### How well it scales

It is made for one firm and runs on a Raspberry Pi. The demo data holds 100 cleaners and 15,100 customers.

- **The schedules** read only the period shown, through indexes on dates, and no page runs a query for each row.
- **The program keeps no state in memory** between requests: sessions and failed sign-ins are in the database.
  More copies of the program could in principle share one database; that has not been tried.
- **Every wait on the database has a limit:** at most 10 connections, and a timeout to connect, to run a
  statement, to wait for a lock and to idle in a transaction.
- **The limit is the list of customers.** It sends one page of 10, 50 or 100 rows, but to search and sort the
  whole list it reads every customer from the database at each request, and searches and sorts them in Node.js.
  With 15,100 customers it is the heaviest page; many more customers would need the database to search, sort and
  page the list itself.
- **No load test has been made,** so the speed is not measured.

### Diagram

The data, as a UML class diagram. A supervisor's account, and the guest's, belong to no cleaner.

```mermaid
classDiagram
  class Customer {
    name
    address
    contact
    customer_since
    note
  }
  class Shift {
    date
    start_time
    end_time
    cleaners_needed
  }
  class Recurrence {
    weekday
    start_time
    end_time
    cleaners_needed
    until_date
  }
  class Cleaner {
    name
    phone
    email
    cities
    note
  }
  class Absence {
    from_date
    to_date
  }
  class Account {
    username
    password_hash
    language
  }
  class Session {
    token_hash
    csrf
    expires_at
  }
  Customer "1" -- "*" Shift : has
  Customer "1" -- "*" Recurrence : has
  Recurrence "0..1" -- "*" Shift : makes
  Shift "*" -- "*" Cleaner : assigned
  Customer "*" -- "*" Cleaner : regular
  Cleaner "1" -- "*" Absence : has
  Cleaner "1" -- "0..1" Account : signs in with
  Account "1" -- "*" Session : has
```

## Local setup

Työvuoroapuri needs [Node.js](https://nodejs.org) 22.18 or newer, its one package (`npm ci --ignore-scripts`), a
[PostgreSQL](https://www.postgresql.org) 17 database at the address `database` of `config/app.json`, and a seed
file: `seed/demo.json`, the fabricated demo data that fills an empty database. That file holds the usernames and
passwords of the demo accounts, so it is not in this repository, and the program does not start without it.

The steps below are for Windows, in PowerShell, in the project's folder. They put PostgreSQL in a folder `postgresql`
beside the project's folder, where it listens on port 5433 of this computer only and asks for no password, as
`config/app.json` expects. Nothing of that folder is in this repository.

### Once

Install [Node.js](https://nodejs.org) 22.18 or newer. Download the zip of PostgreSQL 17 for Windows from
<https://www.enterprisedb.com/download-postgresql-binaries> and unpack it beside the project's folder, so that its
folder `pgsql` becomes `..\postgresql\pgsql`. Then:

```
npm ci --ignore-scripts
..\postgresql\pgsql\bin\initdb -D ..\postgresql\data -U postgres -A trust -E UTF8 --locale=C
Add-Content ..\postgresql\data\postgresql.conf "port = 5433", "listen_addresses = 'localhost'"
..\postgresql\pgsql\bin\pg_ctl -D ..\postgresql\data -l ..\postgresql\server.log -w start
..\postgresql\pgsql\bin\createdb -p 5433 -U postgres -T template0 -E UTF8 -l C tyovuoroapuri
..\postgresql\pgsql\bin\createdb -p 5433 -U postgres -T template0 -E UTF8 -l C tyovuoroapuri_test
```

The second database, `tyovuoroapuri_test`, is for `npm test` only.

Without the demo data, make a seed file of your own from the small one that the tests use. It has the same form,
with one supervisor, three cleaners and three customers:

```
mkdir seed
cp tests/support/fixture.json seed/demo.json
```

Change the passwords in your copy, as those of the tests' file are public.

### Each time

Start the database, then the program:

```
..\postgresql\pgsql\bin\pg_ctl -D ..\postgresql\data -l ..\postgresql\server.log -w -t 600 start
npm start
```

When the program is ready, it prints the address to open:
`Työvuoroapuri is running at http://127.0.0.1:8317/työvuoroapuri (Ctrl+C stops it)`.

If `npm start` stops with `ECONNREFUSED`, the database is not running. After the computer has shut down with the
database running, it checks all its files before it opens, which can take minutes; `-t 600` waits up to ten.

Stop the program with Ctrl+C, then stop the database before shutting the computer down:

```
..\postgresql\pgsql\bin\pg_ctl -D ..\postgresql\data -w stop
```

### Using it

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
  heading; they show 50 rows a page, or 10 or 100 as chosen, with links to the page before and after. A customer's page and a cleaner's page each show the shifts of a week as a grid, from 08:00 to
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
