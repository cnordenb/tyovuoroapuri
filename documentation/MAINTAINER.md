# Työvuoroapuri: maintainer's guide

1. [Put a new version on the server](#put-a-new-version-on-the-server)
2. [Set the server up the first time](#set-the-server-up-the-first-time)
3. [Change a text, a setting or the demo data](#change-a-text-a-setting-or-the-demo-data)
4. [How the code works](#how-the-code-works)
   - [Files and folders](#files-and-folders)
   - [Diagram](#diagram)
   - [No data in the code](#no-data-in-the-code)
   - [How a request is answered](#how-a-request-is-answered)
   - [Pages](#pages)
   - [The schedule](#the-schedule)
   - [Search, sort and pages in the lists](#search-sort-and-pages-in-the-lists)
   - [The pages of a customer and of a cleaner](#the-pages-of-a-customer-and-of-a-cleaner)
   - [Popups](#popups)
   - [The top bar and scrolling](#the-top-bar-and-scrolling)
   - [Themes, icons and the font](#themes-icons-and-the-font)
   - [SQL](#sql)
   - [PostgreSQL](#postgresql)
   - [Changing the tables](#changing-the-tables)
   - [What the database itself enforces](#what-the-database-itself-enforces)
   - [Recurrences](#recurrences)
   - [Accounts and security](#accounts-and-security)
   - [Packages](#packages)
   - [Tests](#tests)
   - [Rules for changing the code](#rules-for-changing-the-code)

## Put a new version on the server

You need: SSH access to the server, and the change already committed and pushed to GitHub. It takes a minute.

1. **Log in to the server.** `ssh <user><server>`
2. **Go to the project's folder.** `cd ~/tyovuoroapuri`, or wherever it was cloned in
   [Set the server up the first time](#set-the-server-up-the-first-time).
3. **Fetch the new version.** `git pull`. It lists the files that changed. Nothing is built: the server runs the
   code as it is. Only if `package-lock.json` is among the files, run `npm ci --omit=dev --ignore-scripts`.
4. **Restart the service.** `sudo systemctl restart tyovuoroapuri`
5. **See that it runs.** `systemctl status tyovuoroapuri` says `active (running)`. If it says `failed`, read the
   reason with `journalctl -u tyovuoroapuri -n 30`: the last lines name the file, the setting or the SQL statement
   that is wrong.
6. **Open the page.** <https://nordenbrink.fi/työvuoroapuri> shows the sign-in page.

The database is kept. At its start the program applies the files of `sql/migrations/` that the database has not
had yet, each once, and changes the tables with the data in them; see [Changing the tables](#changing-the-tables).
The restart stops the old program gently: it finishes the requests it has, then closes the database.

## Set the server up the first time

You need: a server with Debian, SSH access with `sudo`, Node.js 22.18 or newer with `npm` on it (`node --version`),
nginx already serving the site, and Git. These steps have not been tried on the server since the program moved to
PostgreSQL.

1. **Clone the project.** In your home folder on the server: `git clone https://github.com/cnordenb/tyovuoroapuri`
2. **Install the driver.** `cd tyovuoroapuri`, then `npm ci --omit=dev --ignore-scripts`. It installs the one
   package the program uses, `postgres`, and runs no script of a package.
3. **Install PostgreSQL.** `pg_lsclusters` lists `17 main` as `online` if another program already uses it; then
   skip to step 4. If not: `sudo apt update`, then `sudo apt install postgresql`, and `pg_lsclusters` lists it.
4. **Make a role and a database,** with your own user name, the one the service will run as:
   `sudo -u postgres createuser <user>`, then
   `sudo -u postgres createdb -T template0 -E UTF8 -l C -O <user> tyovuoroapuri`. That user then connects over the
   socket of the server without a password. `-l C` sorts names as the tests expect, Å, Ä and Ö after Z, and
   `-E UTF8` keeps those letters. "role already exists" from `createuser` is harmless: go on.
5. **Keep PostgreSQL small.** If `/etc/postgresql/17/main/conf.d/pi.conf` already exists, another program set
   PostgreSQL up: leave the file as it is, as its programs may connect over the network port of the computer
   itself. If not, on a Raspberry Pi with 1 GB of memory, create
   `/etc/postgresql/17/main/conf.d/pi.conf` with `sudo nano`, holding the four lines `listen_addresses = ''`,
   `shared_buffers = 64MB`, `max_connections = 20` and `max_wal_size = 256MB`. Then
   `sudo systemctl restart postgresql`. The first line closes the network port: only the server itself connects.
6. **Copy the seed file to the server.** `seed/demo.json` holds the demo data, with the usernames and passwords of
   the demo accounts, so Git leaves it out and the clone lacks it. On the server: `mkdir tyovuoroapuri/seed`. Then,
   from the project's folder on the computer that has the file:
   `scp seed/demo.json <user><server>:tyovuoroapuri/seed/`. Without the file the program stops at its start and
   names the missing file.
7. **Try it by hand.** In `tyovuoroapuri`:
   `DATABASE_URL='postgres:///tyovuoroapuri?host=/var/run/postgresql' node src/main.ts config/app.json`. The first
   start fills the database and hashes about a hundred passwords, which takes a while on a small computer. Then it
   prints the address it is running at and keeps running. From a second SSH session,
   `curl -i http://127.0.0.1:8317/tyovuoroapuri` answers `308 Permanent Redirect`. Stop it with Ctrl+C. An `ExperimentalWarning` from Node is harmless.
8. **Make it a service.** Create `/etc/systemd/system/tyovuoroapuri.service` with `sudo nano`, with your user name and
   the paths of your server. `readlink -f "$(which node)"` gives the path of Node; one under `/run/user/`, as
   with fnm, lasts one login only, so first copy Node to `/usr/local/bin`:
   `sudo install -m 755 "$(readlink -f "$(which node)")" /usr/local/bin/node`.

   ```
   [Unit]
   Description=Tyovuoroapuri
   After=network.target postgresql.service

   [Service]
   User=<user>
   WorkingDirectory=/home/<user>/tyovuoroapuri
   Environment=DATABASE_URL=postgres:///tyovuoroapuri?host=/var/run/postgresql
   ExecStart=/usr/local/bin/node src/main.ts config/app.json
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

   `DATABASE_URL` is the address of the database on the server; it replaces `database` of `config/app.json`, which
   is the address used while developing. Then `sudo systemctl daemon-reload` and
   `sudo systemctl enable --now tyovuoroapuri`.
9. **Tell nginx about the two addresses.** First keep a copy of the file: `ls /etc/nginx/sites-enabled/` names it,
   and `sudo cp /etc/nginx/sites-available/<site> ~/<site>.before`. In the `server` block of nordenbrink.fi,
   add the lines below above every other `location`: nginx takes the first `location ~` that fits an address,
   so one written earlier, such as one for `.css` files, would take the program's files:

   ```
   location ~ ^/(työvuoroapuri|tyovuoroapuri)(/|$) {
       proxy_pass http://127.0.0.1:8317;
   }
   ```

   Save the file as UTF-8. `sudo nginx -t` says `syntax is ok`; then `sudo systemctl reload nginx`.
10. **Open the page.** <https://nordenbrink.fi/työvuoroapuri> shows the sign-in page, and
    <https://nordenbrink.fi/tyovuoroapuri> leads to the same page.

**If the server's disk is slow,** as an SD card can be, the first start of step 7 may stop with `canceling
statement due to statement timeout` while it fills the database. Nothing is kept then. Fill a database on your
own computer instead and copy it over:

1. **Fill a database at home.** With the PostgreSQL of development running, make an empty database, such as
   `tyovuoroapuri_live` (`createdb -U postgres -h localhost -p 5433 -T template0 -E UTF8 -l C tyovuoroapuri_live`),
   and start the program once with `DATABASE_URL` set to it, `postgres://postgres@localhost:5433/tyovuoroapuri_live`.
   It fills the database in about a minute. Stop it with Ctrl+C.
2. **Dump it.** `pg_dump -U postgres -h localhost -p 5433 --no-owner --no-privileges -f temp/live.sql
   tyovuoroapuri_live`. `temp/` is left out by Git, as the dump holds the hashes of the passwords.
3. **Load it on the server.** Copy it with `scp`, then make the database of step 4 again (`sudo -u postgres dropdb
   tyovuoroapuri`, then `createdb` as there), load it with `psql -d tyovuoroapuri -1 -v ON_ERROR_STOP=1 -q -f
   live.sql`, and run `psql -d tyovuoroapuri -c ANALYZE`, as a loaded database has no statistics yet. Delete
   `live.sql` on the server, and go on at step 7.

The service listens on `127.0.0.1` only, so nothing reaches it except through nginx. The data is on the card of
the server: `pg_dump tyovuoroapuri > backup.sql` copies it to a file.

## Change a text, a setting or the demo data

- **A text.** Every text of the pages is in `locales/fi.json`, `locales/sv.json` and `locales/en.json`, under the same
  key in each. Change it in all three. Tests 32 and 33 fail if a key is missing from one of them.
- **A new language.** Copy `locales/fi.json` to `locales/<code>.json`, translate it, and add the code and the
  language's own name to `languages` in `config/app.json`. Draw its flag as `public/flags/<code>.svg`, and add
  `/flags/<code>.svg` to `assets` in `config/app.json`.
- **A setting.** `config/app.json` holds the port, the address (`basePath`, and `aliasPaths` that redirect to it), the
  address of the database (`database`, replaced by the environment variable that `databaseVariable` names), the
  time zone, how dates are written (`dateFormat`, and `dayFormat` for a date with its weekday), how many weeks
  ahead recurrences make shifts (`horizonWeeks`), how many shifts a day of the month's schedule
  shows before it counts them instead (`scheduleDayFits`), the hours that a grid of hours
  always shows (`scheduleFirstHour`, `scheduleLastHour`), how the city is read from an address (`cityPattern`),
  which item of the navigation each page belongs to (`places`), which pages load style sheets
  or scripts of their own (`sheets`, `scripts`), what the lists are searched in and which columns they have
  (`searches`, `sorts`), the numbers of rows a page of a list can show and the one it shows first
  (`pageSizes`, `pageSize`), how long a session lasts (`sessionSeconds`) and how long before its end the user is
  warned (`sessionWarningSeconds`), the limits of the forms (`maxNotesLength` for notes), the
  headers sent with every page, and the assets: the files of `public/` and the address of each. The program
  refuses to start if a setting is missing, and names it.
- **Start the demo data afresh.** Stop the service, make the database anew with `dropdb tyovuoroapuri` and the
  `createdb` of [Set the server up the first time](#set-the-server-up-the-first-time), and start the
  service: an empty database is filled from `seed/demo.json` again. With the 15,100 customers of the demo data
  that took 52 seconds on the computer of development; the program answers no request until it is done.
- **The seed file.** `plant` in `src/domain/seed.ts` reads it. A cleaner's absence is counted in days from
  the day the database is filled (`from_in_days`, `to_in_days`). A one-off shift has either a `date` or
  `in_days`, days from that day. A recurrence has a weekday and may have `since`, a date: its shifts are then
  made for every week from that date on, also the weeks already gone, which a recurrence added in the program
  never gets. A customer has `regulars`, usernames of cleaners. They are put in before the customer's shifts,
  so every shift of the file gets them by the rule of regular cleaners, in `makeShift` of `roster.ts`: no
  recurrence of the file names cleaners of its own. A one-off shift may name more, `cleaners`. Every cleaner
  in the file has `cities`, a list of the cities they work in; a shift whose customer is in another city is
  left without that cleaner.
- **The demo data of 2026.** `seed/demo.json` has the 100 cleaners, and 15,100 customers, each at an address
  of its own and each with regular cleaners: 600 with recurrences, the others with one or two one-off shifts
  between 2026-01-02 and 2026-12-31. Its dates are of the calendar, so it is meant to fill a database in
  December 2026. Filled on 2026-12-01 it gives 46,372 shifts, 43,951 of them in 2026, none unassigned before
  that day and 147 unassigned after it. No cleaner has two shifts at once. The file was made by a script that
  is not part of the project; ask for it before changing the file by hand.
- **A database from before cleaners had cities** needs nothing done to it. At the next start, when no cleaner
  in it has a city, `settle` in `src/domain/seed.ts` gives every cleaner of `seed/demo.json` the cities of the
  file, found by username. The newest `seed/demo.json` must be on the server for that.
- **Keep the demo data fabricated.** No name, address, telephone number or e-mail address of a real person goes
  into `seed/demo.json` or `tests/support/`. A name is a common first name and a common surname put together at
  random. An e-mail address ends in `example.com`, which belongs to nobody. A telephone number begins with `00`,
  which no Finnish number does. A street has an invented name, such as Mielikuvituskatu or Satukodinkaari; the
  postal code and the town are real.

Restart the service after any of these: files are read once, when the program starts.

## How the code works

Työvuoroapuri is one small web server. It keeps its data in a PostgreSQL database, builds every page on the server and
sends plain HTML. Seven small scripts run in the browser, all in `public/scripts/`: `clock.js` makes the clock
of the top bar run and warns before a session ends, `menus.js` closes a menu on a click outside it, helps an
older browser with popups and shows the hourglass when the page is left,
`finder.js` searches a list while the user types, `slots.js` picks slots and days by click and drag, `fold.js`
fits a grid of hours to the window, `chooser.js` searches the cleaners of a seat, and `fields.js` holds the
buttons beside a field: − and + for a number, and "Luo", which makes a password. Dragging, folding, that
search and those buttons need a script; everything else works
without them. The supervisor's pages change the data; a cleaner's page only reads it.

### Files and folders

| File or folder | What it holds |
| --- | --- |
| `src/` | The program, in TypeScript. See the [diagram](#diagram). |
| `src/main.ts` | Where the program starts: reads the settings file named on the command line, starts listening and prints the address, as `listeningFormat` of `config/app.json` words it. When it is told to stop (`SIGTERM`, `SIGINT`), `closeApp` finishes the open requests and closes the database. |
| `src/app.ts` | Opens everything (`openApp`) and answers one request (`respond`). |
| `src/routes.ts` | The list of addresses: which function answers which address, and who may open it. |
| `src/handlers/` | One function per address: `session.ts` (sign in, sign out, language, theme), `schedule.ts` (the schedule), `customers.ts`, `shifts.ts`, `cleaners.ts`, and `outcomes.ts` with what they share. |
| `src/domain/` | What the program knows about its subject: `roster.ts` (assigning, recurrences, cleaners' accounts), `dates.ts`, `grid.ts` (lays shifts out as the schedule's grid), `listing.ts` (searches and sorts a list), `parse.ts` (checks what a form sent), `password.ts`, `seed.ts` (fills an empty database). |
| `src/store.ts`, `src/template.ts`, `src/web.ts`, `src/config.ts` | The database, the pages, HTTP, and the settings. |
| `sql/migrations/` | The tables, views and triggers of the database, as numbered files that each change the database once; see [Changing the tables](#changing-the-tables). |
| `sql/ledger.sql` | The statements that keep the table `migration`, the list of the migrations a database has had. |
| `sql/queries/` | Every SQL statement the program runs, each under a name. |
| `views/` | The HTML of the pages: `layout.html` around every page, `pager.html` below a list, `pages/`, `forms/`, and `schedule/` with the schedule and its parts. |
| `locales/` | Every text of the pages, one file per language. |
| `public/` | The assets: `style.css` and `bar.css`, the style sheets of every page and of its top bar; `grid.css`, the style sheet of the pages with a grid; `planner.css`, that of the customer page and the cleaner page; in `scripts/` the seven scripts; in `flags/` one flag per language; in `icons/` the icons of the two menus and of the two buttons of a shift; in `fonts/` the font and its licence, `OFL.txt`. |
| `config/app.json` | The settings. `config/tsconfig.json` tells TypeScript how to check the types of the program, `config/tests.tsconfig.json` those of the tests and of `.github/scripts/`. |
| `seed/demo.json` | Fabricated customers (15,100 homes in and around Helsinki), cleaners, shifts of the year 2026 and accounts for the demo, passwords included. Git leaves it out; copy it by hand to where the program runs. |
| `tests/` | The tests: in `tests/pages/` those of the pages, in `tests/browser/` those that need a browser, in `tests/accessibility/` those of the success criteria, and in `tests/support/` what they share: `harness.ts`, `browser.ts`, `probes.js` and `audit.js` (see [Tests](#tests)), `fixture.json` (a small seed) and `setup.json` (the tests' settings and inputs). |
| `package.json`, `package-lock.json` | The commands (`npm start`, `npm test`, `npm run check`), the one package the program uses and the three used while developing. |
| `documentation/` | This guide, `RULES.md`, `REQUIREMENTS.md`, `TESTS.md`, `DECISIONS.md`, `TERMINOLOGY.md`, and the development log in `DEVLOG/`. |
| `README.md` | Introduces the project. |
| `LICENSE` | The terms under which anyone may use the project. |
| `AGENTS.md` | What an AI agent must know before it changes anything here: what to read first, what it must never do, and when a change is done. |
| `CLAUDE.md` | The same for Claude Code, which reads this file by itself. It loads `AGENTS.md` and `RULES.md`. |
| `.claude/skills/` | Step-by-step procedures for AI agents, one folder each, such as how to write the development log. `ub-mode` is copied from another project and keeps its licence beside it. |
| `.claude/settings.json` | Stops Claude Code from committing and from changing `REQUIREMENTS.md`. |
| `.github/` | What GitHub shows contributors: how to contribute, report a bug or a security hole, the pull request form, and the accessibility checklist. |
| `.github/workflows/checks.yml` | Tells GitHub to run the checks and the tests on every push and pull request. |
| `.forgejo/workflows/release.yml` | Tells Forgejo to run the checks and the tests on every push, on the Node.js of the Raspberry Pi, and to copy `master` to `/srv/tyovuoroapuri/` on the Pi and restart the service. Not in use until the steps of setting it up are done. |
| `.github/scripts/check-rules.sh` | Checks the rules a script can check; see [Tests](#tests). |
| `.github/scripts/check-sql.ts`, `.github/scripts/check-sql.json` | Checks that no SQL statement is built from strings (Rule 39), and the settings and texts of that check; see [SQL](#sql). |
| `.gitattributes`, `.gitignore` | How Git treats line endings, and which files it leaves out. |

### Diagram

```mermaid
flowchart TD
  main[main.ts] --> app[app.ts]
  app --> web[web.ts]
  app --> routes[routes.ts]
  app --> template[template.ts]
  routes --> handlers[handlers/]
  handlers --> domain[domain/]
  handlers --> store[store.ts]
  domain --> store
  store --> sql[(sql/ and PostgreSQL)]
  template --> views[(views/ and locales/)]
  main --> config[(config/app.json)]
```

### No data in the code

Rule 31 keeps data out of the code, so each kind of data has one home, and the `.ts` files hold only logic:

| Data | Home |
| --- | --- |
| Texts the user reads | `locales/*.json` |
| HTML | `views/**/*.html` |
| SQL | `sql/migrations/*.sql`, `sql/ledger.sql`, `sql/queries/*.sql` |
| Settings, limits, headers, the address | `config/app.json` |
| Demo data, and the tests' data | `seed/demo.json`, `tests/support/*.json` |

What stays in the code are the names the code itself is made of: addresses in `routes.ts`, names of form fields, names
of SQL statements and pages, HTTP status numbers. Test 369 fails when a string in a `.ts` file holds two words or a
letter outside ASCII, which is how a sentence, a query or a piece of HTML would show.

### How a request is answered

`respond` in `app.ts` does the same steps for every request:

1. **Find the place.** The first part of the address must be `basePath` or one of `aliasPaths`. An alias, or the
   address spelled another way, is redirected to `basePath`. Example: `/tyovuoroapuri/cleaners` is sent to
   `/työvuoroapuri/cleaners`.
2. **Find the account.** The session cookie is looked up in the database. The language is the account's, or for a
   signed-out visitor and for the guest the language cookie's, or Finnish.
3. **Find the asset or the route.** An address listed under `assets` in `config/app.json` is answered with that
   file, to anyone. Every other address is looked up in `routes.ts`. Each route names who may open it: `public`,
   `any` signed-in account, `viewer` (the supervisor and the guest) or `supervisor`. A page of the supervisor
   is `viewer`; everything that changes something is `supervisor`. A signed-out visitor is sent to the
   sign-in page; a cleaner on a supervisor's page gets "forbidden", and so does the guest who sends a
   change, with the text `notice.guest`. Give a new route that changes something `supervisor`, never `viewer`.
   A form sent by a signed-in account must carry that session's `csrf` value.
4. **Run the handler.** It returns one of three things: a page with its values, a redirect (`go`), or a file's content.
   Returning nothing means "not found".
5. **Build the reply.** A page is put inside `layout.html` in the visitor's language.

To add a page: write its HTML in `views/`, its texts in the three locale files (with a `title.<page>` key), a
handler in `src/handlers/`, and a line in `routes.ts`. If it belongs under an item of the navigation, add it to
`places` in `config/app.json` too.

### Pages

The HTML files use a small notation of their own, read by `template.ts`:

| Written | Means |
| --- | --- |
| `{{name}}`, `{{customer.name}}` | A value, made safe for HTML. |
| `{{t shift.add}}` | The text with that key in the visitor's language. |
| `{{t weekday number}}` | The text whose key is `weekday.` followed by the value of `number`. |
| `{{date customer_since}}` | A date, always as DD.MM.YYYY: `dateFormat` in `config/app.json`. |
| `{{day date}}` | A date with its weekday before it, in the visitor's language: `dayFormat`. |
| `{{view chip}}` | The whole of another view, here `chip.html`, in this place. |
| `{{view sure customer}}` | The view `sure.html`, told that `what` is "customer"; inside, the values of `customer` come first. |
| `{{#each shifts}}` … `{{/each}}` | Once for each item; inside, the item's own values come first. |
| `{{#if staffed}}` … `{{else}}` … `{{/if}}` | One part or the other. |

A view never holds a text of its own (Test 35): it names a key, and the text is in `locales/`.

### The schedule

`/` is the landing page of every account: the schedule. The supervisor sees the shifts of all customers, a cleaner
only their own. It holds no list; the lists are on pages of their own, `/customers` and `/cleaners` for the
supervisor, `/myshifts` for a cleaner.

- **Tabs and periods.** The four tabs are the four periods, `day`, `week`, `month` and `year`, each a route.
  `rangeOf` in `dates.ts` gives the first and the last day of a period. The tabs stand in the middle of the
  line of the heading, `.head` in `public/grid.css`.
- **Browsing.** `/`, `/day`, `/week`, `/month` and `/year` show the present period. A date after it shows the
  period that holds that date: `/day/2026/12/01`, `/week/2026/12/01`, `/month/2026/12/01`, `/year/2026/12/01`.
  `schedule.ts` builds the links
  to the period before and after with `stepped` in `dates.ts`, and the link back to the present one. The tabs
  keep the date, so the week of a chosen day is one step away. A date that does not exist gives "not found".
- **The line in the middle** names the period shown: the weekday and date of a day, the week number of a week
  (`weekOf` in `dates.ts`, counted as ISO 8601 does), the name and year of a month, the number of a year. A
  day's line stands at the
  right, against the link to the next day, so that the date stays in place and only the weekday changes.
- **The parts.** `browse.html` holds the links and the line in the middle; `schedule.html` puts the tabs above
  it and a grid below it.
- **The shifts** are read by the statement `shift.during`. It marks each `ended`, `ongoing` or `coming`, as of
  the moment the page was made, and `unassigned` when the supervisor looks and the shift lacks cleaners.
- **Unassigned** is the class `open`. Whatever has it in a schedule, a block, the count of a folded cell, a day
  of a year or the item of the legend, gets the fill `--open-fill` and a dashed frame in `--danger`, both in
  `public/grid.css`, so that the colour is not its only mark. The frame is an `outline`; the frame of an
  ongoing shift is a `box-shadow`, so that a shift that is both shows both.
- **The fills of unassigned and of ended,** `--open-fill` and `--ended-fill` in `public/style.css`, are pale
  mixes in the light theme and colours of their own in the dark one, `#806453` and `#67697b`. Each of those
  two is as dark as a contrast of 3 with the page allows, which leaves white text 5.4 on it; a link on such a
  fill is therefore white in the dark theme, by the rule under the fills in `grid.css`. A darker fill has
  less than 3 with the page and fails Test 359; a lighter one takes contrast from the text. In the column of
  today, which is lighter than the page, the fills have 2.6.
- **A shift** is drawn by `chip.html`: its times and the address of its customer, for the supervisor a link to
  the customer's page. The schedule shows no cleaners; the customer page does. On a day the
  address stands without its city, which the column already names.
- **The grid.** `gridOf` in `src/domain/grid.ts` turns the shifts into `columns` and `rows` of cells, and a view
  of `views/schedule/` draws them:

| Period | View | A row | A column | A cell holds |
| --- | --- | --- | --- | --- |
| day | `hourgrid.html` | an hour | a city with a shift that day | the shifts of that hour |
| week | `hourgrid.html` | an hour | a day, a link to that day | the shifts of that hour |
| month | `monthgrid.html` | a week, a link to it | a weekday | the day, a link to it, with its shifts or their numbers |
| year | `yeargrid.html` | a week of a month | a weekday | the day, a link to it, filled when it has shifts |

- **A year** is a list of its twelve months, `.months` in `grid.css`: four in a row, two in a window narrower
  than 56rem. Each month has its name, a link to it, with how many shifts it has and how many are unassigned,
  and under it a small table of the class `days` with every day of the month, a week a row. `byMonth` in
  `grid.ts` makes them from the shifts of the whole year, which `shift.during` reads: `monthCell` takes the
  shifts of a month and gives them to `weekRows`, the function that also makes the rows of a month's grid,
  with `fits` set to nothing, so that a day gets the number of its shifts and never the shifts themselves.
- **A day of a year** is a link to that day. It has the class `busy`, a fill, when it has shifts, `open`, the
  colour of unassigned, when one of them is unassigned, and `today`, a ring. The number of its shifts stands
  beside it in a window of 90rem or wider, and is its `title` in any window. The weekdays above are the short
  names `weekday.short` of `locales/`. The height of a row comes from the height of the window, in `.days th`
  of `grid.css`: 21 rows of days and about 26rem of everything else. Change the 26rem when the top of the
  page changes height. In a lower window the year scrolls inside its place.
- Shifts of a recurrence exist only as far ahead as `horizonWeeks`, so the days after that show none.

- **The city** of a shift is what `cityPattern` in `config/app.json` finds in the customer's address. The
  pattern names two parts: `city`, the text after a postal code of five digits, and `rest`, the address before
  it. `located` in `grid.ts` parts them for every shift, and `chip.html` shows `rest` and, on a line of its own,
  the city. On a day the city is the column instead, its heading in larger letters (`.place` in
  `public/grid.css`); an address the pattern does not fit comes whole under a last column, "Muu". A day
  without shifts has no column, and says so.
- **The hours.** A day and a week always show the rows from `scheduleFirstHour` to `scheduleLastHour`, 08:00
  to 18:00 now: ten rows, the last of 17:00. `hoursOf` in `grid.ts` adds an hour before or after them only when
  a shift lies there.
- **A shift stands in the hour it begins in.** `hourRows` puts a shift into the cell of the hour of its start
  and into no other: a row holds only the shifts that begin in its hour, and no shift shows twice. `spread`
  marks a shift `alone` when no other shift of its column shares an hour with it, and gives it `rows`, the
  number of hours it covers. In a grid that fits, a shift that is alone is drawn as one block from its start
  down over its hours; shifts that overlap stand one under the other, each in the hour it begins in.
- **Fitting the window.** The grid takes the height the window leaves, `flex` in `public/grid.css`. The
  heading row is only as high as its text, and the rows under it share the rest: `.grid thead th` has a set
  height and `.grid td` has none. Keep it so: Firefox gives the spare height to the rows without a set height,
  and a height on the cells of the hours would hand it all to the heading row. `public/scripts/fold.js` then
  gives the grid one of two classes. `fitted`, when everything
  fits: each block is laid over its hours, as high as `rows` rows, and a text too long for it is cut; a block
  with buttons first gives up some of its content, see "The button that assigns" below. `folded`,
  when the grid would be higher or wider than its place: every cell shows its button of the class `count`,
  "3 työvuoroa", instead of its shifts. Without the script the grid has neither class: it shows
  everything and scrolls.
- **The unfolded row.** In a folded grid one row can be unfolded, the class `unfolded`: at the start the row
  of the present hour, `.now`, when the grid shows it, and after that the row the user clicks; a click on the
  unfolded row folds it again. `unfold` in `fold.js` shows the shifts of the row, which `hourgrid.html` wraps
  in a `div` of the class `held`, in the row itself, and gives every row a height: the rows above keep
  theirs, the unfolded row gets what its shifts need, and the rows below share what is left, none lower than
  a line of text, `least`. `shared` does that sum. When the rows below cannot give enough, the shifts of a
  cell scroll inside it, under the height `--room`. So the grid keeps its height, and the hours above the
  unfolded one stay where they are. The script lays the grid out again on every click of a row and when the
  window changes, unless a popup is open.
- **The frame** round the unfolded row has the colour `--frame` of `style.css`. It is a `box-shadow` on the
  cells of the row, in `grid.css`: an outline of the row itself would lie under its cells.
- **Expand all.** Under the grid `hourgrid.html` has a tick box of the class `all`, "Laajenna kaikki", hidden
  until the script shows it. Ticked, the grid gets neither class, as without the script: every shift shows in
  the hour it begins in, and the grid scrolls. It is off whenever a page opens.
- **A day of the month** shows its shifts one by one up to `scheduleDayFits` of them, 3 now; above that it shows
  how many there are and how many are unassigned.

- **The width.** The schedule is wider than the other pages: `main.wide` in `public/style.css`, half-way
  between their 72rem and the whole window. The customer page and the cleaner page are 72rem and centred, like
  the others.
- **The week of one person.** The customer page, `/customers/14`, and the cleaner page, `/cleaners/7`, show the
  same grid of a week with the shifts of that customer or that cleaner only, and
  `/customers/14/week/2026/12/07` another week. `scheduleOf` in `schedule.ts` makes the model for the schedule
  and for both pages; their views draw it with `browse.html` and `hourgrid.html`. `sheets` in `config/app.json`
  lists the style sheets each page loads besides `style.css` and `bar.css`: `grid.css`, and for these two pages
  `planner.css`.
- **The absences of a cleaner** are red on every schedule of that cleaner: `scheduleOf` reads them with the
  statement `absence.spans` whenever the schedule is of one cleaner, `byDay` marks the days of a week `off`, and
  `hourgrid.html` gives their cells the class `off`. The colour is `--danger`.
- **On the customer page** the model carries `managed`, and `chip.html` then draws a shift for managing it: a
  stripe in the colour of its kind, `recurring` or `oneoff`, which `shift.during` gives; how many cleaners it
  needs; its cleaners; and, while the shift is upcoming, `tending.html`: the button with a pencil, named
  "Muokkaa", and the popup it opens, see [Popups](#popups). On a block a click anywhere opens it. Such a
  shift is a grid of two columns, `.chip:has(.tend)` in `public/planner.css`: the times and the pencil share the
  first row, the pencil at the top right, and the rest follows below, each in a row of its own. The popup
  holds the seats of the shift, then `views/forms/shiftform.html`, the form that changes the shift, and the
  button that removes the shift.
- **Seats.** `customerView` in `customers.ts` gives each shift its `assigned` and `free` cleaners and its
  `seats`, which `seatsOf` in `src/domain/roster.ts` makes: one for each cleaner assigned, then a vacant one
  for each cleaner still needed. `tending.html` draws every seat as a small form. A vacant seat is a chooser:
  a search field and a list of the free cleaners that shows five at a time. A held seat, of the class `taken`,
  shows its cleaner as text beside the button "Vaihda"; `open` in `chooser.js` then lays the chooser over the
  name, and the form sends the cleaner as `replaces`, so that choosing another swaps the two. Both go to
  `/shifts/12/assign`. Only free cleaners who work in the customer's city are offered, see
  [What the database itself enforces](#what-the-database-itself-enforces).
- **The chooser** is the work of `public/scripts/chooser.js`. When the field is entered, `enter` empties it
  and `place` puts the list right under the field. The list is `position: fixed` in `public/planner.css`: it
  lies above the popup and moves nothing (Rule 32). Typing narrows it. A click on a name, or Enter, is the
  work of `send`: a vacant seat sends its form at once; a held seat first opens its question, a `dialog` of
  the class `sure` inside the form, with the two names, and only its "Vahvista" sends the form. Leaving the
  chooser empties it, and hides it again in a held seat. Without the script the list always shows, with a
  button to send it, and nothing asks. To a screen reader the field is a `combobox` that controls the list:
  `unfold` sets its `aria-expanded` and the class `shut` of the chooser, which hides the list. Escape first
  closes the list (`close`), and only a second Escape the popup.
- **The button that assigns.** An unassigned shift has a second button in `tending.html`, of the class
  `assign`, after the pencil: its name, "Määrää siivooja", and a picture, as wide as the shift and at its
  foot, in the last row of the grid, which takes the height left over. It opens the same popup, and `seat` in
  `chooser.js` then enters the first vacant seat, so that its list is open at once. A block can be too low for
  all of it. `stretch` in `fold.js` then gives the block the class `tight`, which hides the need and the mark,
  and if that is not enough the class `short`: the button lies unseen over the whole block, so that a click
  anywhere on it assigns, and only the pencil shows. A window narrower than 56rem hides the name.
- **The buttons − and +** beside "Siivoojia tarvitaan", in `shiftform.html` and `repeatform.html`, are a
  `span` of the class `stepper`; `public/scripts/fields.js` moves the number, and the style sheet hides the
  arrows of the browser. After any of the forms the browser comes back
  to the week of that shift (`toCustomer` in `outcomes.ts`). A form that cannot be right gives the customer
  page again with the text `error.invalid`, and an end that is not after the start with `error.order`. The
  browser refuses that end before it is sent: the field of the end names the field it must come after in
  `data-after` and the text in `data-fault`, and `ordering` in `fields.js` sets that text as the field's fault.
  The two colours are `--accent` and `--oneoff` in `public/style.css`; a one-off shift also has a dashed stripe.
- **A refused form says which field is wrong.** A function of `src/domain/parse.ts` gives either the fields of
  the form or a `Fault`: the names of the wrong fields, as `wrong`, and the key of the text, as `error`.
  `isFault` tells them apart. `customerform.html` and `cleanerform.html` give each wrong field
  `aria-invalid`, an `aria-describedby` to a `span` of the class `fault` with the text `error.field`, and
  `autofocus`, so that focus lands on the first of them. A new field of such a form needs the same three
  lines in its view. A field that must be filled in has `required`; the style sheet puts a star before its
  label, and the form starts with the line `form.required`, of the class `must`, which explains the star.
  The sign-in form has no such field, star or line: the guest leaves the password empty, and an empty form
  is answered like a wrong password, with the red text `error.signin` under the button.
  The star is for the eye only: its `content` in `public/style.css` has an empty text for screen readers,
  which hear "required" from the field itself.
- **A field is named by its label alone.** A label that also holds a button, as the stepper of
  `shiftform.html` and the password of `cleanerform.html` do, would lend the button's text to the name of
  the field, so such a field has an `aria-label` with the same text of `locales/` as its label.
- **A control without words has a tooltip.** A button, link or `summary` that shows only an icon or a sign,
  as the menus of the top bar, the closing button of a popup, the stepper and an empty slot do, has a `title`
  with the same text as its `aria-label`, so that a pointer resting on it shows what it is. Test 364 fails on
  a control that has neither words nor a `title`. The two icons beside the menus are no controls: each is a
  picture with a name, `role="img"` and an `aria-label`, and a `title`, so that a screen reader that reads
  what is under the pointer has something to say there. Nothing that is seen may be `aria-hidden` unless
  the part around it says the same in its name, as the short weekdays and the sums of the year do.
- **Every table has a name** for screen readers. A grid takes it from the period above it,
  `aria-labelledby="period"`, the `id` that `views/schedule/browse.html` gives the period; a month of the
  year and every list have an `aria-label` with the text of their heading. Give a new table one of the two.
  The header of a week in a month starts with the word "Viikko" of the class `unseen`.
- **Regular cleaners.** The right margin of the customer page lists the regular cleaners of the customer,
  the table `regular`: each a link to the cleaner, with a button that takes the cleaner off the list. Under
  them is a chooser of the cleaners who work in the customer's city, the statement `regular.offered`; a pick
  is sent at once to `/customers/14/regulars`, `addRegular` in `customers.ts`. `makeShift` in `roster.ts`
  adds every new shift, one made by a slot and one made by a recurrence alike, and then runs the statement
  `regular.assign`: the regular cleaners whom nothing blocks and who work in the city are assigned, in the
  order they were made regular, until the shift has the cleaners it needs. A regular cleaner who is not free
  is passed over without a word, and shifts that exist already are not touched. The demo data names them
  under `regulars` of a customer; only an empty database gets them.
- **Adding a shift.** On the customer page every slot is a small form of its own in `hourgrid.html`, with the
  day, the hour, the next hour and 1 cleaner in hidden fields, and a button, `.slot`. A click sends it to
  `/customers/14/shifts`, and `addShift` in `shifts.ts` adds a one-off shift of that hour. A shift is as
  wide as its cell and lies over its slots, which then cannot be clicked. A drag over slots of
  one day is the work of `public/scripts/slots.js`: it marks the slots, and when the button is let go it writes the end
  of the last slot into the form of the first and sends it. Escape before that gives the drag up (`drop`).
- **Picking by click and drag** is the same script for slots and for the days of the calendar of absences. A
  button of the class `slot` is one thing to pick; `data-lane` holds what a drag must stay within, the day of a
  slot; the field marked `data-end` in the button's form is the one that takes the value of the last one picked.
- **Making a shift weekly.** The popup of a one-off shift has the box "Toistuu viikoittain" and a last day.
  Ticked, `changeShift` calls `repeatShift` in `roster.ts`: the shift becomes the first of a new recurrence on
  its weekday, and the following weeks are made up to the horizon.
- **The recurrences** of the customer stand at the left of the week as a table, `#recurrences` in
  `views/pages/customer.html`: a line for each with its weekday in the plural, the texts `weekdays`, its time,
  its last day and the buttons "Muokkaa", which
  opens `views/forms/repeatform.html` in a popup, and "Poista". See [Recurrences](#recurrences).
- **Beside the week.** `.planner` in `public/planner.css` keeps the week in the middle of the window, as wide
  as the rest of the page, and puts the `aside` into the margin beside it in a window of 110rem or wider: at
  the left on the customer page and, with the class `right`, at the right on the cleaner page, where it holds
  the absences. The two margins are equally wide, at least `--side`, so the list moves nothing. In a narrower
  window the `aside` comes below the week.
- **"Tallenna" beside "Peruuta"** has the class `primary`, which makes it blue.

Example: to show up to five shifts in a day of the month, set `scheduleDayFits` to 5 in `config/app.json`.

### Search, sort and pages in the lists

The customers page and the cleaners page each have a field to search, a menu of cities and a menu of rows per
page above the list, `views/pages/finder.html`, column headings that are links, `views/pages/heads.html`, and
below the list the pager, `views/pager.html`. All send their choice in the address, as in
`/customers?search=katu&city=Espoo&sort=name&order=descending&size=10&page=2`.

- **The list** comes whole from the database, in the order of its statement. `listPage` in
  `src/handlers/outcomes.ts` then searches and sorts it with `found` and `sorted` in `src/domain/listing.ts`,
  and only then cuts out the page asked for with `paged`. So a search and a sort cover every row, not only
  those of the page shown.
- **Search.** A row stays when every word typed is found in one of its columns named in `searches` in
  `config/app.json`. Capitals and small letters count as the same.
- **City.** The menu offers every city found in the rows, `citiesOf` in `listing.ts`, and "Kaikki" first; a
  chosen city keeps only its rows, `within` in `listing.ts`. Every row carries `cities`, a list: a customer's
  one city is read from the address with `cityPattern` (`cityOf`); a cleaner's are their own, from the table
  `cleaner_city`. The column of the cleaners page shows them as one text, `city`.
- **While typing.** `public/scripts/finder.js` asks the server for the page again 150 milliseconds after the last key,
  puts the `#list` of the answer in place of the one shown, and writes the number of rows found on all its
  pages, `data-count` of `#list`, as the text `list.found`, into the status element; the address follows. The server stays the only
  place that searches. `scripts` in `config/app.json` says which pages load the script. Without the script,
  Enter sends the field.
- **Sort.** `sorts` lists the columns of a list in the order they stand in: each becomes a heading, with the
  text `sort.<column>` of the three locale files. The cells of a row in `overview.html` or `cleaners.html` must
  stand in the same order. A heading sorts by its column in rising order and, chosen again, in falling order;
  `sortOrders` holds the two words, which are also the values of `aria-sort` that mark the heading in use.
  Until a heading is chosen the list keeps the order of its statement. The rows are ordered as the alphabet of
  the page's language has it, and rows without a value come last.
- **Pages.** A page shows `size` rows, one of `pageSizes` in `config/app.json` (10, 50 and 100), and
  `pageSize`, 50, until another is chosen. The pager below the list says "Sivu 2 / 7" and links to the
  page before and the page after, where there is one; it is left out when every row fits on one page. A page
  past the last shows the last. A new search, city or number of rows starts again at page 1, as the form has
  no `page`; a sort does too, and every link keeps the number of rows chosen.

Example: to give the cleaners page a new column, add it to the statement `cleaner.list`, its name to
`sorts.cleaners`, a text `sort.<name>` to the three locale files, and a `<td>` in the same place in
`views/pages/cleaners.html`.

### The pages of a customer and of a cleaner

- **The heading** says what the person is: the text `title.customer` or `title.cleaner`, a colon and the name.
- **The note.** Each of the two pages holds one note, a text such as "cannot work Mondays", drawn by
  `views/forms/notesform.html`. Without a note there is only the button "Lisää muistiinpano". It opens a
  popup, the `dialog` with the `id` `notes`, with the field, "Tallenna" and "Peruuta", so that nothing on the
  page moves (Rule 32). A saved note stands as text under the
  heading "Muistiinpano", and the button reads "Muokkaa muistiinpanoa". Saving an empty field takes the note
  away. The text is sent to `/customers/14/notes` or `/cleaners/7/notes`; `noting` in
  `src/handlers/outcomes.ts` checks it with `parseNotes` and stores it. Only the supervisor sees a note. A text
  longer than `maxNotesLength`, 2000 now, is not stored.
- **The cities of a cleaner** are the cities the cleaner works in. The form of a cleaner,
  `views/forms/cleanerform.html`, has a box to tick for every city of the customers; `cleanerForm` in
  `cleaners.ts` lists them. They are shown and searched, and a cleaner can be assigned only to a shift of a
  customer in one of them.
- **A password can be made by the button "Luo"** beside the password field of `cleanerform.html`. `generate`
  in `public/scripts/fields.js` draws `generatedLength` characters, 10 now, from the sets `generatedSets` of
  `config/app.json` (small letters, capitals, digits, signs), at least one from each set, and shows them in
  the field as plain text, to be copied before the form is saved. The program keeps only the hash.
- **Where notes and cities are kept.** In tables of their own: `customer_note`, `cleaner_note`, and
  `cleaner_city`, one row for each city of a cleaner; the view `cleaner_cities` puts them together for the
  pages.
- **Adding an absence.** "Lisää poissaolo" on the cleaner page leads to the calendar,
  `views/forms/absenceform.html`, at `/cleaners/7/absences/new`: the grid of a month, each free day a small form
  with a button, each absent day marked. A click on a day sends that day as the first and the last; a drag
  over days sends the first and the last of them, by `public/scripts/slots.js`. `addAbsence` in `cleaners.ts`
  stores the absence and shows the month again. `absenceView` makes the model with `scheduleOf`, which marks
  the cleaner's absences; other months are at `/cleaners/7/absences/new/month/2027/01/01`.
- **Removing asks first.** Every button that removes is drawn by `views/forms/sure.html`, as in
  `{{view sure customer}}`. It opens a popup that asks the text `sure.customer` and has "Kyllä", which sends the
  form to `/customers/14/remove`, and "Ei". A new thing that can be removed needs a route
  `/<name>s/:id/remove` and the texts `remove.<name>` and `sure.<name>`. The buttons that remove a customer
  and a cleaner stand on the page that changes them, under the form; `editing` in `outcomes.ts` and
  `cleanerForm` in `cleaners.ts` give that page the `id` that `sure.html` needs.
- **Customer since** is not asked for a new customer: `addCustomer` in `customers.ts` sets it to the day the
  customer is added. The form that changes a customer still has the field.
- **The week** below them is described in [The schedule](#the-schedule).

### Popups

The popup of a shift, the popup of a recurrence, the popup of a note, the question before removing and the
question before a swap are each a `dialog` with an `id`.

- **Opening and closing.** A button with `commandfor="shift-12"` and `command="show-modal"` opens the `dialog`
  with that `id`; a button with `command="close"` closes it. The browser does this by itself, without a script.
- **Nothing behind an open popup can be used:** the browser keeps clicks and the keyboard away from the rest
  of the page until the popup is closed. A popup opened from a popup, as the question before removing a shift,
  lies above the first one.
- **Four ways to close:** "Peruuta" or "Ei"; the cross at the top right, the button of the class `shut` that
  ends every popup; Escape; and a click beside the popup, which `closedby="any"` allows.
- **An older browser,** before Chrome 135, Firefox 144 or Safari 26.2, does not know `command`. The second half
  of `public/scripts/menus.js` then opens and closes the popups.
- **A new popup** needs a `dialog` with an `id` of its own, a button that opens it, the button `shut`
  copied from `views/forms/repeatform.html` with that `id`, and a name: `aria-labelledby` with the `id` of its
  heading or its question.
- **The warning of a session** is the `dialog` with the `id` `ending` in `views/layout.html`. `warnsAt` in
  `app.ts` reckons the moment `sessionWarningSeconds` before the session ends, the clock carries it as
  `data-warns`, and `warn` in `clock.js` opens the popup once when that moment has come. It only warns: the
  session ends when it was set to end at sign-in.

Example: to allow a longer note, raise `maxNotesLength` in `config/app.json`.

### The top bar and scrolling

- **The top bar** is in `views/layout.html`: the name of the program in the middle
  as a label with the clock to its right, and on the far right the username, the button to sign out and the two
  menus. In a window narrower than 112rem the name and the clock have a row of their own. The bar has a padding
  of up to 5rem at both ends. Its styles are in `public/bar.css`.
- **The side panel** holds the navigation: the `nav` of the class `side`, before the top bar in `layout.html`,
  and only for a signed-in user. `body` is a grid of two columns in `style.css`: the panel fills the first from
  top to bottom, and the top bar and `main` share the second. In a window narrower than 56rem the panel is a
  row under the top bar. The sign-in page has one column, so its rules place the bar and `main` themselves.
  There `main` does not scroll or cut: the text of a failed sign-in stands under the form, outside its box.
- **The two menus** are `details` elements, which the browser opens and closes without a script, and only one
  at a time. `public/scripts/menus.js` closes an open one when anything outside it is clicked. An open menu
  lies over the page: its `z-index` in `bar.css` is 3, above the 1 and 2 of the sticky parts of a grid.
- **The hourglass** is the `p` of the class `wait`, the first thing in `body` in `views/layout.html`, with its
  styles in `bar.css`: a pale veil over the window with the icon `hourglass.svg` turning in its middle. Clicks
  go through it. It shows in two cases. When the page is left, by a link or a form, `menus.js` gives `html`
  the class `loading`, and takes it away if the page is shown again from the browser's memory. While a page
  is still arriving, it shows by the style sheet alone, until the browser has read the last element of
  `body`, the hidden `span` of the class `loaded`. It appears a quarter of a second late, so a page that
  loads at once shows none. `finder.js` gives `html` the same class while it asks for a list. Under an open
  popup the hourglass cannot be seen. With "reduce motion" set in the system it stands still.
- **The status element** is the `p` of the class `said` after the hourglass, with `role="status"`: what a
  script writes into it, a screen reader says without moving focus. `tell` in `menus.js` writes the text
  `loading` while `html` has the class `loading`, and `finder.js` the number of rows after a search. It is
  never seen: it has the class `unseen`, which hides a text from the eye and leaves it to a screen reader.
  The same class holds the state and kind of a block, "Poissa" in the heading of a day, and the like.
- **The skip link** is the first thing in `body`, a link of the class `skip` to `#main`. It shows only
  while it has focus, so the first Tab of a page shows it.
- **The clock** shows the date and time of the moment the page was made, in the time zone of `config/app.json`.
  `public/scripts/clock.js` then keeps it running in the browser: it reads the moment, the time zone and `dateFormat`
  from the clock's `data-` values, so the date turns by itself at midnight. On the schedule it also fetches the
  page again at midnight, unless a popup is open or a field has been changed (`busy`); it then waits until the
  popup is closed. Other pages are left alone, so that nothing typed into a form is lost. Without the
  script the time stands still.
- **A window both narrow and low,** under 40rem each way, as at a zoom of 400%, has no parts that stay: the
  last media query of `bar.css` lets the whole page scroll, the top bar and the side panel with it.
- **Where the user is.** `present` in `app.ts` gives every page two values: `here`, the name of the page, and
  `place`, the item of the navigation the page belongs to, looked up in `places` in `config/app.json`. In
  `layout.html` every item is a link, so that Tab reaches each of them, as a screen reader needs. The item of the
  page itself carries `aria-current="page"`; the item above a page further in, such as a customer's page under
  "Asiakkaat", carries `aria-current="true"`. `bar.css` styles them by that value, not by the element: "page"
  is filled and in the side panel framed, "true" underlined. The tabs of the schedule and the choice of the
  present period ("Tänään") work the same way, without the frame. Test 366 fails on such an item that Tab
  does not reach.
- **The page never scrolls.** `body` is as high as the window and hides what does not fit. `main`, below the top
  bar, scrolls by itself when it must. A page that is one long table puts the table in `<div class="scroll">`:
  then only the table scrolls, under its headings, which stay in place.

- **Scrollbars** are drawn by the pages, at the end of `public/style.css`: shown without hovering wherever
  something scrolls, and always `--bar` wide, 2rem now, about twice the usual. This works in Chrome, Edge and
  Safari. Firefox lets a page choose only between its usual and a thinner scrollbar, and keeps its own.

Example: a new page with one long list wraps its table in `<div class="scroll">`, like `views/pages/cleaners.html`.

### Themes, icons and the font

- **Themes.** `themes` in `config/app.json` lists the three themes, `auto`, `dark` and `light`, each with the name of
  its icon. The choice is kept in a cookie of the browser, not on the account. The page says which theme
  it has in `data-theme` on its `html` element, and `public/style.css` does the rest: every colour is written once
  at the top, as `light-dark(<light>, <dark>)`, and `auto` lets the browser choose by the setting of the system.
  Example: to change the dark background, change the second colour of `--paper`.
- **Icons.** An icon is a one-coloured picture in `public/icons/`. The style sheet uses it as a mask, so it always
  has the colour of the text. A new icon needs its file, a line under `assets` in `config/app.json`, and a class
  with its `mask-image` in the style sheet, like `.sun`.
- **The font** is Nunito Sans Bold, `public/fonts/NunitoSans-Bold.woff`: the bold weight of the font, with the
  letters of western and northern European languages only, which keeps the file at 20 kB. A language with other
  letters needs the font cut again from the original at <https://github.com/google/fonts/tree/main/ofl/nunitosans>.
  Its licence, `public/fonts/OFL.txt`, must stay beside it.
- **Assets are kept by the browser for a day** (`assetHeaders` in `config/app.json`). The address of the style
  sheet carries a number that changes whenever an asset changes, so a new style sheet shows at once after a
  restart. A changed picture or font shows after a day, or at once with Ctrl+F5.

### SQL

A file in `sql/queries/` holds several statements, each under a name in square brackets:

```
[customer.remove]
DELETE FROM customer WHERE id = :id
```

The code runs a statement by its name, `run(store, 'customer.remove', { id })`, and gives the values for the `:names`.
Every statement is shown to the database when the program starts, so a mistake in one stops the start and names
itself.

A statement that adds a row whose `id` is needed ends in `RETURNING id` and is run with
`add(store, 'customer.add', values)`, which gives the `id`. `all` gives every row, `get` the first, and
`transaction` runs several statements as one. They are all in `src/store.ts`, the only file that knows the
driver. Each of them answers later, so every call is waited for: `await run(store, 'customer.remove', { id })`. A
call that is not waited for may run after the page is sent; Test 378 fails on one (Rule 52).

A value that a statement names and the code does not give stops the request with the name of the value. The
writes of one action of a user go into one `transaction` (Rule 43): if one fails, none is kept.

`transaction(store, async (inside) => { ... })` gives its work a store of its own, `inside`. The statements that
belong together are run with `inside`, not with `store`; one run with `store` is not part of the transaction.
In `src/domain/roster.ts`, `atomic` does the same for a function that also needs the settings. A statement
that fails ends its transaction, and nothing of it is kept.

No statement is built from strings (Rule 39): the text of a statement is read whole from a file, and its values
travel beside it. `.github/scripts/check-sql.ts` checks that, and GitHub and Forgejo run it on every push. Run it
yourself before you commit, from the project's folder, after `npm ci --ignore-scripts`:

```
node .github/scripts/check-sql.ts
```

It reads every `.ts`, `.js` and `.sql` file that Git knows. It finds every call of the driver by its type,
whatever the variable is named, and for each text given to the driver it goes back to where the text came from:
through a constant to its value, through a parameter to every call of its function, and through a field to every
place that writes the field. The text passes when every way back ends at a text written whole, such as a line of
`tests/support/setup.json`, or at one of the two functions named under `trusted` in
`.github/scripts/check-sql.json`: `readText`, which reads a file, and `numbered`, which writes `$1` for `:name`.
Those two it does not look into, so read a change of them with care. Anything else fails: a `+`, a template with
a value in it, a call of any other function. In a `.sql` file it fails on a statement that is built inside the
database with `EXECUTE`; the `EXECUTE FUNCTION` of a trigger passes. Each `FAIL` names the file and the line:

- **"the text of a statement is made in the code"**: move the statement into a file of `sql/queries/` under a
  name, write each value as a `:name`, and run it with the functions of `src/store.ts`.
- **"a call of the driver that this check does not know"**: the code calls the driver in another way than
  `unsafe`, `begin`, `describe`, `values`, `end`, `identifier`, a tagged template and `postgres` itself. Use
  the functions of `src/store.ts`. If the call is truly needed, name it in `check-sql.json`: under `harmless`
  when no text of a statement goes through it, or under `senders` with the place of that text among its
  arguments, counted from 0.

Two statements are written in the code, in `start` of `tests/support/harness.ts`: those that make and remove
the schema of a test. The name of a schema cannot be given as a value, so each is a template that the driver
tags, `` keeper`CREATE SCHEMA ${keeper.identifier(name)}` ``: the driver quotes the name itself, and would send
any other `${...}` as a value. The check passes such a template and counts it as a query. Rule 31 allows SQL in
the code in `harness.ts` for this alone, and Test 369 passes only a template that the driver tags, only in the
files of `rules.statementFiles` in `tests/support/setup.json`.

The check ends with a table: a row for every file that holds statements, with how many it holds under
`queries` and how many of them are built under `unparameterised`, and the sums in the last row, `total`. A
file of `sql/queries/` counts its named statements, a migration counts as one, as it is run whole, and a file of
code or JSON counts each text that reaches the driver from it. After the table comes one line, such as
"0/82 queries are unparameterised: OK", with OK in green. When the first number is not 0 it ends in NOT OK, in
red, and the check fails.

A constant written in a statement, such as `'oneoff'` or `LIMIT 1`, is part of its text and passes. The check
does not follow a text that is handed on in another way than those above, such as `unsafe.call(...)`.

### PostgreSQL

The program keeps its data in PostgreSQL 17, through the package `postgres`. The setting `database` of
`config/app.json` is the address of the database while developing; on the server the environment variable
`DATABASE_URL` replaces it. The files of `sql/migrations/` make and change the tables; see
[Changing the tables](#changing-the-tables).

No wait on the database is endless (Rule 44). `config/app.json` sets `poolSize`, the most connections the program
opens (10); `connectSeconds`, the longest wait for a connection (10); `statementMilliseconds`, the longest a
statement may run (10000); `lockMilliseconds`, the longest wait for a lock (5000); and
`idleTransactionMilliseconds`, the longest a transaction may stand idle (10000). A statement that passes its
limit fails, its request is answered with an error, and the program goes on.

**While developing,** a PostgreSQL 17 lies in the folder `postgresql` beside the project's folder. It is not part
of the project. `..\postgresql\start.cmd` starts it and `..\postgresql\stop.cmd` stops it. It listens on port
5433, takes connections from this machine only, and asks for no password. It must be running for `npm start` and
for `npm test`; without it both stop with `ECONNREFUSED`. It holds two databases: `tyovuoroapuri` for
`npm start` and `tyovuoroapuri_test` for the tests. To make one anew, from the project's folder:

```
..\postgresql\pgsql\bin\dropdb -p 5433 -U postgres tyovuoroapuri
..\postgresql\pgsql\bin\createdb -p 5433 -U postgres tyovuoroapuri
```

What a statement must mind:

- A value is written `:name`; `src/store.ts` turns it into the `$1` of PostgreSQL, so a value is never part of
  the text of a statement (Rule 39). A value that is compared with `NULL` needs its type:
  `CAST(:cleaner_id AS BIGINT) IS NULL`.
- A truth value comes back as `true` or `false`, and a `bigint`, such as an `id` or a `count(*)`, as a number.
- A date is kept as `date`, a time of day as `time` and a moment as `timestamptz` (Rule 37). `types` in
  `src/store.ts` gives the code a date as the text `2026-12-01` and a time as `08:00`, which
  `src/domain/dates.ts` reckons with, and takes them back in that form. A moment is a `Date` in the code.
- No `SELECT *`, `NOT IN`, `= NULL` or `OFFSET` (Rule 40); Test 374 looks for them. Name the columns, and write
  `NOT EXISTS` and `IS NULL`.
- A page reads its rows with a few statements, never with one statement for each row of another (Rule 41):
  `shift.seated` and `shift.candidates` read the cleaners of every shift of a week at once.
- `recurrence.due` ends in `FOR UPDATE`: it locks the recurrences it gives, so that two requests at the same
  moment do not both make their shifts. See [Recurrences](#recurrences).

### Changing the tables

The tables are changed only by adding a file to `sql/migrations/` (Rule 38). You need: the PostgreSQL of
development running.

1. **Add a file.** Name it with the next number and what it does, such as `0003-customer-phone.sql`. Write in it
   the statements that change the database from what the files before it left: `ALTER TABLE`, `CREATE INDEX`,
   `CREATE OR REPLACE VIEW`. A view that reads a column whose type changes is dropped first and made again after.
2. **Never change a file that has been committed.** A database that has had it would not get the change. A
   correction is a new file.
3. **Run the tests.** `npm test` starts every test from an empty schema and applies all the files in order.
   Tests 370 to 372 fail when a table lacks a primary key, when a foreign key column is not the first column of
   an index, or when a column has a type that Rule 37 does not allow.
4. **Start the program.** `npm start` applies the new file to your own database and adds its name to the table
   `migration`. A file that fails changes nothing: each runs in a transaction of its own, and the program stops
   with the message of PostgreSQL.

`migrate` in `src/store.ts` does this at every start, with the statements of `sql/ledger.sql`. Two programs that
start at once wait for each other. A database made before there were migrations gets the first file again, which
only makes what is missing, and then the later ones.

### What the database itself enforces

The migrations hold the rules that must never be broken, so that no code can forget them (Rule 36):

- **The view `blocked`** lists every pair of shift and cleaner that may not be assigned, with the reason: `overlap`
  (the cleaner has another shift at that time) or `absent` (the cleaner has an absence that day). The select box of
  the customer page leaves these cleaners out, and a trigger refuses to insert such an assignment.
  Ask it about one shift and one cleaner at a time, as the trigger and `assignment.blocked` do, or through
  `LEFT JOIN LATERAL` as `shift.candidates` does. Joined whole, as with `NOT EXISTS`, PostgreSQL builds every
  overlapping pair of all shifts first, millions with the demo data: a customer page then took 2 seconds here
  and over 10 on a Raspberry Pi.
- **The city is checked beside it,** since the city of a customer is read from the address by the program and
  not by the database. `shift.candidates` and `assignment.blocked` in `sql/queries/shifts.sql` take the city as
  `:city`; `customerView` and `assign` in `roster.ts` give it with `cityOf`. A cleaner who does not work in the
  city is left out of the select box, and assigning one is refused with the reason `city`, the text
  `refused.city`. An assignment that was made before stays.
- **The view `staffing`** gives each shift its number of assigned cleaners, and `staffed`: whether it has as many as
  it needs. The overview and the customer page both read their status from it.
- **Two triggers free shifts.** When an absence is added, the cleaner's assignments on those days are removed. When a
  shift is moved in time, the assignments that the new time blocks are removed. Those shifts then show as unassigned,
  at the top of the overview.
- **The triggers lock the cleaner first** (Rule 42). Two requests that assign one cleaner at the same moment, or
  one that assigns while another adds an absence, wait for each other, so the second sees what the first did.
- Removing a customer removes its shifts and recurrences; removing a cleaner removes their account, absences and
  assignments.
- Every table has a primary key, and every column that points at another table starts an index (Rules 33, 35).

### Recurrences

A weekly recurring shift is stored as a recurrence: a weekday, times, and `next_date`, the first day for which no
shift has been made yet. `extendRecurrences` in `roster.ts` runs with every request, and makes the dated shifts up to
`horizonWeeks` ahead, moving `next_date` forward. Each dated shift is then an ordinary shift: it is assigned, changed
and removed on its own, and a removed one does not come back. Removing the recurrence removes all its shifts.
Two requests may arrive at the same moment, so `recurrence.due` locks the recurrences it gives, and
`extendRecurrences` asks it again inside its transaction: the second request waits, and then finds nothing due.

A recurrence is changed with `changeRecurrence` in `roster.ts`: its times, how many cleaners it needs and its last
day. Its shifts that have not begun get the new times, shifts after the last day are removed, and `next_date` is
set back to the day after its last shift, so that a later last day makes the missing shifts. Its weekday is not
changed, and the cleaners assigned to its shifts stay. A shift that a recurrence makes is added by `makeShift`,
like any other, and so gets the regular cleaners of the customer who are free that day.

### Accounts and security

- A password is stored as a salted scrypt hash, never as itself (Rule 47). The hash is reckoned beside the other
  work, so a sign-in does not hold up other requests. A session is a random value in a cookie; the database
  stores only its SHA-256.
- Nothing secret is in the repository (Rule 46): `seed/demo.json` is left out by Git, and the address of the
  database of the server is given in `DATABASE_URL`. The program writes to its log only the errors of requests.
- The supervisor's account comes from the seed file; cleaners' accounts are made with the cleaner, on the
  supervisor's pages.
- **The guest** is the account whose `password_hash` is empty (`NULL`): it signs in with its username and no
  password, opens every `viewer` route and no `supervisor` route, so it sees what the supervisor sees and
  changes nothing. The pages still show it the buttons and forms; sending one is refused. The program makes
  the account at its start, with the username `guestUsername` of `config/app.json`, unless that username
  is taken. A constraint of the database keeps a cleaner's account from being without a password. The
  language the guest chooses is kept in the browser only, as many people share the account. To have no
  guest, remove the row from the table `account` and choose a `guestUsername` nobody knows.
- After `signInMaxFailures` wrong passwords for one username within `signInWindowSeconds`, that username is refused
  until the time has passed.
- The cookies are marked `Secure`. Browsers accept that over plain HTTP only from the computer itself
  (`http://127.0.0.1`), which is what makes `npm start` usable while developing.

### Packages

The program uses one package, `postgres`, the driver of the database. Developing uses three more, to check the
types: `typescript`, `types/node` and `undici-types`. `package-lock.json` was written by hand, and
`npm ci --ignore-scripts` installs exactly what it lists, at the exact versions of `package.json` (Rule 48), and
runs no script that a package brings.
`npm install` is not used in this project. To change a version:

1. **Ask the registry.** `npm view <name><version> dist.tarball dist.integrity dependencies`
2. **Write the answer** into `package-lock.json` (`version`, `resolved`, `integrity`) and the version into
   `package.json`. A dependency it names needs an entry of its own.
3. **Check.** `npm ci --ignore-scripts` fails if a hash or a version does not match.

Keep `types/node` at version 22, the Node.js of the server, so that the type check refuses what the server lacks.

### Tests

Run the tests with `npm test`, and the type check with `npm run check`. You need the PostgreSQL of development
running, and Chrome, Chromium or Edge installed: the tests of `tests/browser/` open the pages in one, without a
window. They look for it in the usual places (`browser.paths` in `tests/support/setup.json`); if yours is
elsewhere, give its path in the environment variable `BROWSER`. Without a browser those tests fail and say so.
All the tests take about two minutes on a computer with many cores, and about five when the files run one at a
time, as on a machine of two cores. GitHub runs them on every push and pull request, with a PostgreSQL 17 of its
own that `.github/workflows/checks.yml` starts and the Chrome its machines have; a green tick in the
repository's **Actions** tab means they all passed. That the browser tests pass there has not been seen yet.
No test waits forever: a command Chrome does not answer within `browser.answer` of `setup.json`, 30 seconds,
fails with the name of the command, as `Error: Runtime.evaluate`, and `--test-timeout` in `package.json` stops any
test after two minutes. After the last test of a file, Chrome that has not quit within `browser.answer` is
killed, the server of each test drops its open connections, and `--test-force-exit` ends the file even if
something is still open. Node prints the results of the files in the order of `npm test`, so while a file runs
the log stops at its last test that ended, and the files after it wait.

| File | What its tests check |
| --- | --- |
| `tests/access.test.ts` | Signing in, who may open what, and the choice of language. |
| `tests/cleaners.test.ts` | A cleaner's own shifts, and the supervisor's pages for cleaners and absences. |
| `tests/customer.test.ts` | The customer page: shifts, assigning, and the pages for customers. |
| `tests/locales.test.ts` | That the three languages are complete and the views hold no text. |
| `tests/overview.test.ts` | The overview of customers. |
| `tests/periods.test.ts` | The schedule by day, week and month. |
| `tests/pages/bar.test.ts` | The top bar, the navigation, signing in and out, and the pages that refuse. |
| `tests/pages/calendar.test.ts` | The grids of the schedule, the month and the year. |
| `tests/pages/lists.test.ts` | Search, sort and choice of location in the two lists. |
| `tests/pages/person.test.ts` | The cleaner page. |
| `tests/pages/planner.test.ts` | The customer page: slots, recurring shifts, notes. |
| `tests/pages/staff.test.ts` | Cleaners, absences, the lists and a cleaner's own shifts. |
| `tests/pages/tending.test.ts` | Regular cleaners, the popup of a shift, and what a form refuses. |
| `tests/browser/pointer.test.ts` | What a click, a drag or a key does: slots, popups, folding, choosers. |
| `tests/browser/window.test.ts` | What only a drawn page shows: places, colours, the font, scrolling. |
| `tests/accessibility/markup.test.ts` | Success criteria that the HTML of a page shows: titles, language, headings, tables. |
| `tests/accessibility/drawn.test.ts` | Success criteria that need a drawn page: names, contrast, focus, size of targets, zoom. |
| `tests/rules.test.ts` | Rules 10, 11, 31, 33, 35, 37, 38, 40, 44, 48, 50, 52 and 53. |

The tests need the PostgreSQL of development to be running; see [PostgreSQL](#postgresql). Each test starts the
program in a schema of its own in the database `tyovuoroapuri_test`, which `start` in `tests/support/harness.ts`
makes and removes again (`namespace` in `tests/support/setup.json`), filled from `tests/support/fixture.json`, with the
clock stopped at the `now` of `tests/support/setup.json`, and then uses it as a browser would: it requests pages,
follows links by their text and sends forms. A test's number is in its name, and `TESTS.md` lists them. The files run
in the order of the `test` command of `package.json`, which is why the numbers follow that order; a new test file
is added to that command and to `coverage`. A run that is cut short leaves its schemas, named `test_` and a
number, in that database; they do no harm, and making the database anew removes them.

A browser test starts the program the same way and opens its pages in a tab of the browser: `browsing` in
`tests/support/browser.ts` gives the tab, which goes to an address, clicks, drags, types and presses a key, all
by a selector of `browser.marks` in `tests/support/setup.json`. What the test wants to know about the page it
asks a probe, a small function of `tests/support/probes.js` that runs in the page: `tab.ask('count', selector)`.
A new question is a new probe there. The browser is started once for a test file and closed after it.

An accessibility test checks one success criterion of `.github/ACCESSIBILITY.md` on the pages, and names it as
"WCAG 2.4.2". Those of `drawn.test.ts` go through the pages listed under `audit` in `tests/support/setup.json` and
ask the probes of `tests/support/audit.js`, which measure contrast, sizes and focus; `tab.parts()` gives the
accessibility tree of the page, the role and the name of each part as Chrome tells them to a screen reader. A new
page goes into the lists of `audit`.

A test says which requirement it proves, as "Req. 54", in its purpose in `TESTS.md`. An accessibility test names its
success criterion there, and the requirement beside it where one covers the same thing. A test passes or it fails
the run: none is set aside as a failure that is known.

GitHub also runs `.github/scripts/check-rules.sh`, which checks what a script can check without knowing the language of
the code: that no folder holds too many files, that no two files share a name, that no line or file of code is too long,
that the development log keeps its form, and that `TESTS.md` numbers its tests 1, 2, 3 and so on. Run it yourself before
you commit, from the project's folder:

```
bash .github/scripts/check-rules.sh
```

On Windows, run it in Git Bash. Each line says `ok`, `skip`, `todo` or `FAIL`, and every `FAIL` names the file and the
rule. A `todo` does not fail: it lists the placeholders, names in double braces, still to fill in from the template.

When you add, change or remove a test, update `TESTS.md`.

Most of accessibility cannot be tested. `.github/ACCESSIBILITY.md` lists every success criterion of WCAG 2.2 AA; those
marked **human verification required** you check yourself, by using the interface as the item says, whenever a change
touches what the item is about. Mark each `[x]` when it holds.

AI agents write code by `ub-mode`, which runs three tools that are not part of the project: crapper, which scores
each function by how complex it is and how much of it the tests run; dryer, which finds code written twice; and
mutator, which changes the code on purpose to see whether a test notices. They need Python 3.11 or newer; for C also
gcc, CMake and gcovr (`pip install gcovr`), and on Windows Ninja. To have them, clone them once next to the project's
folder, in Git Bash:

```
cd ..
git clone https://github.com/cnordenb/crapper
git clone https://github.com/cnordenb/dryer
git clone https://github.com/cnordenb/mutator
```

The first run of each sets itself up. What they write in the project, `.metrics/` and `target/`, Git leaves out.
`AGENTS.md` lists the languages they work for. crapper reads its coverage from `npm run coverage`.

### Rules for changing the code

`RULES.md` has the full list; the tests, `check-rules.sh` and `check-sql.ts` check most of it.

- No file over 400 lines of code, no function over 60, and no line over 120 characters.
- No folder over 7 files, except `documentation/DEVLOG/`; the main folder may hold 8, and holds 8 now.
- No two files with the same name, except `SKILL.md`.
- No comments in the code. Explain what needs explaining in this guide instead.
- The page itself never scrolls; see [The top bar and scrolling](#the-top-bar-and-scrolling). Try a new page in a
  low and in a narrow window.
- Four style sheets, to stay within 400 lines each: `public/style.css` for every page, `public/bar.css` for the
  top bar, `public/grid.css`, which only the pages with a grid load, and `public/planner.css` for the customer
  page and the cleaner page.
- The scripts of `public/scripts/` are plain JavaScript, because a browser cannot run TypeScript. Nothing checks
  their types, and the tests of `tests/browser/` run them only in Chrome: keep them short, and try them in a
  browser after changing them. A new script needs a line under `assets` and its pages under `scripts` in
  `config/app.json`.
- After changing a style sheet or a view, look at the page in Firefox and in Chrome: they lay a table out
  differently, and the tests see only Chrome.
- Rule 32: whatever opens must lie above the page, as a popup, a menu or a list does, and move or resize
  nothing. A part that shows only sometimes keeps its place while hidden, with `visibility`, not `display`.
- No data in the code; see [No data in the code](#no-data-in-the-code).
- No SQL statement is built from strings (Rule 39): a statement stays whole in its file and its values are given
  beside it. `node .github/scripts/check-sql.ts` checks it; see [SQL](#sql).
- Every call of the store is waited for with `await`, and inside a transaction it is given the store of that
  transaction; see [SQL](#sql).
- TypeScript only of the kind Node.js can run by removing the types: no `enum`, no `namespace`, and imports end
  in `.ts`.
- The compiler is not silenced (Rules 49, 50): no `any`, no `!` after a value, no `as` but `as const`. Where a
  value may be missing, give a default (`const [first = ''] = list`) or check it. What comes from outside is
  checked where it enters (Rule 51): `toConfig` checks the settings, `toSeed` the seed, `parse.ts` every form.
- Only `new Error(...)` is thrown, and a `catch` does something (Rule 53).
- The tables change only by a new file in `sql/migrations/`; see [Changing the tables](#changing-the-tables).
- `REQUIREMENTS.md` defines what the project does, and only the chief developer may change it.
- Record what you change, and why, in the last part of `documentation/DEVLOG/`, under the day's date, and list any
  decision in `DECISIONS.md`.
- Only humans commit. AI agents leave their work for a human to read, test and commit.
