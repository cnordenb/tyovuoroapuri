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
   - [The top bar and scrolling](#the-top-bar-and-scrolling)
   - [Themes, icons and the font](#themes-icons-and-the-font)
   - [SQL](#sql)
   - [What the database itself enforces](#what-the-database-itself-enforces)
   - [Recurrences](#recurrences)
   - [Accounts and security](#accounts-and-security)
   - [Packages](#packages)
   - [Tests](#tests)
   - [Rules for changing the code](#rules-for-changing-the-code)

## Put a new version on the server

You need: SSH access to the server, and the change already committed and pushed to GitHub. It takes a minute.

1. **Log in to the server.** `ssh <user>@<server>`
2. **Go to the project's folder.** `cd ~/tyovuoroapuri`, or wherever it was cloned in
   [Set the server up the first time](#set-the-server-up-the-first-time).
3. **Fetch the new version.** `git pull`. It lists the files that changed. Nothing is installed or built: the server
   runs the code as it is.
4. **Restart the service.** `sudo systemctl restart tyovuoroapuri`
5. **See that it runs.** `systemctl status tyovuoroapuri` says `active (running)`. If it says `failed`, read the
   reason with `journalctl -u tyovuoroapuri -n 30`: the last lines name the file, the setting or the SQL statement
   that is wrong.
6. **Open the page.** <https://nordenbrink.fi/työvuoroapuri> shows the sign-in page.

The database in `data/` is kept. A change of `sql/schema.sql` only adds what is missing; a table that already exists
is not changed. While the project is a demo with fabricated data, the simple way to a new table layout is to
[start the demo data afresh](#change-a-text-a-setting-or-the-demo-data).

## Set the server up the first time

You need: a server with Debian, SSH access with `sudo`, Node.js 22.18 or newer on it (`node --version`), nginx already
serving the site, and Git. The server needs no `npm` and no packages.

1. **Clone the project.** In your home folder on the server: `git clone https://github.com/cnordenb/tyovuoroapuri`
2. **Copy the seed file to the server.** `seed/demo.json` holds the demo data, with the usernames and passwords of
   the demo accounts, so Git leaves it out and the clone lacks it. On the server: `mkdir tyovuoroapuri/seed`. Then,
   from the project's folder on the computer that has the file:
   `scp seed/demo.json <user>@<server>:tyovuoroapuri/seed/`. Without the file the program stops at its start and
   names the missing file.
3. **Try it by hand.** `cd tyovuoroapuri`, then `node src/main.ts config/app.json`. The first start fills the
   database and hashes about a hundred passwords, which takes a while on a small computer. It prints nothing and
   keeps running. From a second SSH session, `curl -i http://127.0.0.1:8317/tyovuoroapuri` answers
   `308 Permanent Redirect`. Stop it with Ctrl+C. An `ExperimentalWarning` from Node is harmless.
4. **Make it a service.** Create `/etc/systemd/system/tyovuoroapuri.service` with `sudo nano`, with your user name and
   the paths of your server (`which node` gives the path of Node):

   ```
   [Unit]
   Description=Tyovuoroapuri
   After=network.target

   [Service]
   User=<user>
   WorkingDirectory=/home/<user>/tyovuoroapuri
   ExecStart=/usr/bin/node src/main.ts config/app.json
   Restart=on-failure
   UMask=0077

   [Install]
   WantedBy=multi-user.target
   ```

   `UMask=0077` makes the database readable by that user only. Then `sudo systemctl daemon-reload` and
   `sudo systemctl enable --now tyovuoroapuri`.
5. **Tell nginx about the two addresses.** In the `server` block of nordenbrink.fi in nginx's configuration, add:

   ```
   location ~ ^/(työvuoroapuri|tyovuoroapuri)(/|$) {
       proxy_pass http://127.0.0.1:8317;
   }
   ```

   Save the file as UTF-8. `sudo nginx -t` says `syntax is ok`; then `sudo systemctl reload nginx`.
6. **Open the page.** <https://nordenbrink.fi/työvuoroapuri> shows the sign-in page, and
   <https://nordenbrink.fi/tyovuoroapuri> leads to the same page.

The service listens on `127.0.0.1` only, so nothing reaches it except through nginx.

## Change a text, a setting or the demo data

- **A text.** Every text of the pages is in `locales/fi.json`, `locales/sv.json` and `locales/en.json`, under the same
  key in each. Change it in all three. Tests 27 and 28 fail if a key is missing from one of them.
- **A new language.** Copy `locales/fi.json` to `locales/<code>.json`, translate it, and add the code and the
  language's own name to `languages` in `config/app.json`. Draw its flag as `public/flags/<code>.svg`, and add
  `/flags/<code>.svg` to `assets` in `config/app.json`.
- **A setting.** `config/app.json` holds the port, the address (`basePath`, and `aliasPaths` that redirect to it), the
  time zone, how dates are written (`dateFormat`, and `dayFormat` for a date with its weekday), how many weeks
  ahead recurrences make shifts (`horizonWeeks`), how many shifts a day of the month's schedule
  shows before it counts them instead (`scheduleDayFits`), which item of the navigation each page belongs to
  (`places`), how long a session lasts, the limits of the forms, the headers sent with every page, and the
  assets: the files of `public/` and the address of each. The program refuses to start if a setting is missing,
  and names it.
- **Start the demo data afresh.** Stop the service, move `data/tyovuoroapuri.db` out of the way, and start the
  service: an empty database is filled from `seed/demo.json` again. The dates in that file are counted in days from
  the day the database is filled (`in_days`, `from_in_days`), so the demo never starts out of date.
- **Keep the demo data fabricated.** No name, address, telephone number or e-mail address of a real person goes
  into `seed/demo.json` or `tests/support/`. A name is a common first name and a common surname put together at
  random. An e-mail address ends in `example.com`, which belongs to nobody. A telephone number begins with `00`,
  which no Finnish number does. A street has an invented name, such as Mielikuvituskatu; the postal code and the
  town are real.

Restart the service after any of these: files are read once, when the program starts.

## How the code works

Työvuoroapuri is one small web server. It keeps its data in one SQLite file, builds every page on the server and
sends plain HTML. One small script runs in the browser, `public/clock.js`, and only makes the clock of the schedule
run; everything works without it. The supervisor's pages change the data; a cleaner's page only reads it.

### Files and folders

| File or folder | What it holds |
| --- | --- |
| `src/` | The program, in TypeScript. See the [diagram](#diagram). |
| `src/main.ts` | Where the program starts: reads the settings file named on the command line and starts listening. |
| `src/app.ts` | Opens everything (`openApp`) and answers one request (`respond`). |
| `src/routes.ts` | The list of addresses: which function answers which address, and who may open it. |
| `src/handlers/` | One function per address: `session.ts` (sign in, sign out, language, theme), `schedule.ts` (the schedule), `customers.ts`, `shifts.ts`, `cleaners.ts`, and `outcomes.ts` with what they share. |
| `src/domain/` | What the program knows about its subject: `roster.ts` (assigning, recurrences, cleaners' accounts), `dates.ts`, `grid.ts` (lays shifts out as the schedule's grid), `parse.ts` (checks what a form sent), `password.ts`, `seed.ts` (fills an empty database). |
| `src/store.ts`, `src/template.ts`, `src/web.ts`, `src/config.ts` | The database, the pages, HTTP, and the settings. |
| `sql/schema.sql` | The tables, views and triggers of the database. |
| `sql/queries/` | Every SQL statement the program runs, each under a name. |
| `views/` | The HTML of the pages: `layout.html` around every page, `pages/`, `forms/`, and `schedule/` with the schedule and its parts. |
| `locales/` | Every text of the pages, one file per language. |
| `public/` | The assets: `style.css`, the style sheet of every page; `grid.css`, the style sheet of the schedule; `clock.js`, the one script; in `flags/` one flag per language; in `icons/` the icons of the two menus; in `fonts/` the font and its licence, `OFL.txt`. |
| `config/app.json` | The settings. `config/tsconfig.json` tells TypeScript how to check the types. |
| `seed/demo.json` | Fabricated customers (homes in and around Helsinki), cleaners, shifts and accounts for the demo, passwords included. Git leaves it out; copy it by hand to where the program runs. |
| `tests/` | The tests, and in `tests/support/` what they share: `harness.ts`, `fixture.json` (a small seed) and `setup.json` (the tests' settings and inputs). |
| `data/` | The database, made on the first start. Git leaves it out. |
| `package.json`, `package-lock.json` | The commands (`npm start`, `npm test`, `npm run check`) and the three packages used while developing. |
| `documentation/` | This guide, `RULES.md`, `REQUIREMENTS.md`, `TESTS.md`, `DECISIONS.md`, `TERMINOLOGY.md`, and the development log in `DEVLOG/`. |
| `README.md` | Introduces the project. |
| `LICENSE` | The terms under which anyone may use the project. |
| `AGENTS.md` | What an AI agent must know before it changes anything here: what to read first, what it must never do, and when a change is done. |
| `CLAUDE.md` | The same for Claude Code, which reads this file by itself. It loads `AGENTS.md` and `RULES.md`. |
| `.claude/skills/` | Step-by-step procedures for AI agents, one folder each, such as how to write the development log. `ub-mode` is copied from another project and keeps its licence beside it. |
| `.claude/settings.json` | Stops Claude Code from committing and from changing `REQUIREMENTS.md`. |
| `.github/` | What GitHub shows contributors: how to contribute, report a bug or a security hole, the pull request form, and the accessibility checklist. |
| `.github/workflows/checks.yml` | Tells GitHub to run the checks and the tests on every push and pull request. |
| `.github/scripts/check-rules.sh` | Checks the rules a script can check; see [Tests](#tests). |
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
  store --> sql[(sql/ and data/)]
  template --> views[(views/ and locales/)]
  main --> config[(config/app.json)]
```

### No data in the code

Rule 31 keeps data out of the code, so each kind of data has one home, and the `.ts` files hold only logic:

| Data | Home |
| --- | --- |
| Texts the user reads | `locales/*.json` |
| HTML | `views/**/*.html` |
| SQL | `sql/schema.sql`, `sql/queries/*.sql` |
| Settings, limits, headers, the address | `config/app.json` |
| Demo data, and the tests' data | `seed/demo.json`, `tests/support/*.json` |

What stays in the code are the names the code itself is made of: addresses in `routes.ts`, names of form fields, names
of SQL statements and pages, HTTP status numbers. Test 41 fails when a string in a `.ts` file holds two words or a
letter outside ASCII, which is how a sentence, a query or a piece of HTML would show.

### How a request is answered

`respond` in `app.ts` does the same steps for every request:

1. **Find the place.** The first part of the address must be `basePath` or one of `aliasPaths`. An alias, or the
   address spelled another way, is redirected to `basePath`. Example: `/tyovuoroapuri/cleaners` is sent to
   `/työvuoroapuri/cleaners`.
2. **Find the account.** The session cookie is looked up in the database. The language is the account's, or for a
   signed-out visitor the language cookie's, or Finnish.
3. **Find the asset or the route.** An address listed under `assets` in `config/app.json` is answered with that
   file, to anyone. Every other address is looked up in `routes.ts`. Each route names who may open it: `public`,
   `any` signed-in account, or `supervisor`. A signed-out visitor is sent to the sign-in page; a cleaner on a
   supervisor's page gets "forbidden".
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
| `{{#each shifts}}` … `{{/each}}` | Once for each item; inside, the item's own values come first. |
| `{{#if staffed}}` … `{{else}}` … `{{/if}}` | One part or the other. |

A view never holds a text of its own (Test 30): it names a key, and the text is in `locales/`.

### The schedule

`/` is the landing page of every account: the schedule. The supervisor sees the shifts of all customers, a cleaner
only their own. It holds no list; the lists are on pages of their own, `/customers` and `/cleaners` for the
supervisor, `/myshifts` for a cleaner.

- **Tabs and periods.** The three tabs are three routes: `/` is today, `/week` the week from Monday to Sunday,
  `/month` the calendar month. `rangeOf` in `dates.ts` gives the first and the last day of a period.
- **The line under the heading** says which period it is: for today the clock, for the week its week number
  (`weekOf` in `dates.ts`, counted as ISO 8601 does), for the month its name, from `month` in the locale files.
- **The clock** shows the moment the page was made, in the time zone of `config/app.json`. `public/clock.js`
  then counts the seconds on in the browser, and fetches the page again at midnight. Without the script the time
  stands still. Only the tab of today loads the script.
- **The shifts** are read by the statement `shift.during`. It marks each `ended`, `ongoing` or `coming`, as of
  the moment the page was made, and `unassigned` when the supervisor looks and the shift lacks cleaners.
- **The grid.** `gridOf` in `src/domain/grid.ts` turns the shifts into `columns` and `rows` of cells, and one view
  of `views/schedule/` draws each period:

| Period | View | A row | A column | A cell holds |
| --- | --- | --- | --- | --- |
| today | `daygrid.html` | an hour | a customer with a shift today | the shift, in every hour it touches |
| week | `weekgrid.html` | an hour | a day | the shifts that begin in that hour, each drawn by `chip.html` |
| month | `monthgrid.html` | a week | a day | the day's shifts, or how many there are and how many are unassigned |

The hours run from the earliest beginning to the latest end of the period's shifts. A day of the month shows its
shifts one by one up to `scheduleDayFits` of them, 3 now; above that it shows the two numbers instead.

Example: to show up to five shifts in a day of the month, set `scheduleDayFits` to 5 in `config/app.json`.

### The top bar and scrolling

- **The top bar** is in `views/layout.html`: the navigation on the left, the name of the program in the middle
  as a label, and on the right the username, the button to sign out and the two menus.
- **Where the user is.** `present` in `app.ts` gives every page two values: `here`, the name of the page, and
  `place`, the item of the navigation the page belongs to, looked up in `places` in `config/app.json`. In
  `layout.html` the item of the page itself is not a link and carries `aria-current="page"`; the item above a page
  further in, such as a customer's page under "Asiakkaat", stays a link and carries `aria-current="true"`. The
  style sheet marks both. The tabs of the schedule work the same way.
- **The page never scrolls.** `body` is as high as the window and hides what does not fit. `main`, below the top
  bar, scrolls by itself when it must. A page that is one long table puts the table in `<div class="scroll">`:
  then only the table scrolls, under its headings, which stay in place.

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
[customer.get]
SELECT id, name, address, contact, customer_since FROM customer WHERE id = :id
```

The code runs a statement by its name, `get(store, 'customer.get', { id })`, and gives the values for the `:names`.
Every statement is prepared when the program starts, so a mistake in one stops the start and names itself.

### What the database itself enforces

`sql/schema.sql` holds the rules that must never be broken, so that no code can forget them:

- **The view `blocked`** lists every pair of shift and cleaner that may not be assigned, with the reason: `overlap`
  (the cleaner has another shift at that time) or `absent` (the cleaner has an absence that day). The select box of
  the customer page leaves these cleaners out, and a trigger refuses to insert such an assignment.
- **The view `staffing`** gives each shift its number of assigned cleaners, and `staffed`: whether it has as many as
  it needs. The overview and the customer page both read their status from it.
- **Two triggers free shifts.** When an absence is added, the cleaner's assignments on those days are removed. When a
  shift is moved in time, the assignments that the new time blocks are removed. Those shifts then show as unassigned,
  at the top of the overview.
- Removing a customer removes its shifts and recurrences; removing a cleaner removes their account, absences and
  assignments.

### Recurrences

A weekly recurring shift is stored as a recurrence: a weekday, times, and `next_date`, the first day for which no
shift has been made yet. `extendRecurrences` in `roster.ts` runs with every request, and makes the dated shifts up to
`horizonWeeks` ahead, moving `next_date` forward. Each dated shift is then an ordinary shift: it is assigned, changed
and removed on its own, and a removed one does not come back. Removing the recurrence removes all its shifts.

### Accounts and security

- A password is stored as a salted scrypt hash, never as itself. A session is a random value in a cookie; the
  database stores only its SHA-256.
- The supervisor's account comes from the seed file; cleaners' accounts are made with the cleaner, on the
  supervisor's pages.
- After `signInMaxFailures` wrong passwords for one username within `signInWindowSeconds`, that username is refused
  until the time has passed.
- The cookies are marked `Secure`. Browsers accept that over plain HTTP only from the computer itself
  (`http://127.0.0.1`), which is what makes `npm start` usable while developing.

### Packages

The program uses no packages. Developing uses three, to check the types: `typescript`, `@types/node` and
`undici-types`. `package-lock.json` was written by hand, and `npm ci` installs exactly what it lists.
`npm install` is not used in this project. To change a version:

1. **Ask the registry.** `npm view <name>@<version> dist.tarball dist.integrity dependencies`
2. **Write the answer** into `package-lock.json` (`version`, `resolved`, `integrity`) and the version into
   `package.json`. A dependency it names needs an entry of its own.
3. **Check.** `npm ci` fails if a hash or a version does not match.

Keep `@types/node` at version 22, the Node.js of the server, so that the type check refuses what the server lacks.

### Tests

Run the tests with `npm test`, and the type check with `npm run check`. GitHub runs them on every push and pull
request; a green tick in the repository's **Actions** tab means they all passed.

| File | What its tests check |
| --- | --- |
| `tests/access.test.ts` | Signing in, who may open what, and the choice of language. |
| `tests/cleaners.test.ts` | A cleaner's own shifts, and the supervisor's pages for cleaners and absences. |
| `tests/customer.test.ts` | The customer page: shifts, assigning, and the pages for customers. |
| `tests/locales.test.ts` | That the three languages are complete and the views hold no text. |
| `tests/overview.test.ts` | The overview of customers. |
| `tests/rules.test.ts` | Rules 10, 11 and 31 in the code. |

Each test starts the program with an empty database in memory, filled from `tests/support/fixture.json`, with the
clock stopped at the `now` of `tests/support/setup.json`, and then uses it as a browser would: it requests pages,
follows links by their text and sends forms. A test's number is in its name, and `TESTS.md` lists them. The files run
in the order of their names, which is why the numbers follow that order.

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

`RULES.md` has the full list; the tests and `check-rules.sh` check most of it.

- No file over 400 lines of code, no function over 60, and no line over 120 characters.
- No folder over 7 files, except `documentation/DEVLOG/`; the main folder may hold 8, and holds 8 now.
- No two files with the same name, except `SKILL.md`.
- No comments in the code. Explain what needs explaining in this guide instead.
- The page itself never scrolls; see [The top bar and scrolling](#the-top-bar-and-scrolling). Try a new page in a
  low and in a narrow window.
- `public/style.css` is close to its 400 lines. What only the schedule needs goes in `public/grid.css`.
- `public/clock.js` is plain JavaScript, because a browser cannot run TypeScript. No test runs it and nothing
  checks its types: keep it short, and try it in a browser after changing it.
- No data in the code; see [No data in the code](#no-data-in-the-code).
- TypeScript only of the kind Node.js can run by removing the types: no `enum`, no `namespace`, and imports end
  in `.ts`.
- `REQUIREMENTS.md` defines what the project does, and only the chief developer may change it.
- Record what you change, and why, in the last part of `documentation/DEVLOG/`, under the day's date, and list any
  decision in `DECISIONS.md`.
- Only humans commit. AI agents leave their work for a human to read, test and commit.
