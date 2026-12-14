clanker - non-human developer, AI agent (eg. Claude Code)
requirement - a numbered statement in REQUIREMENTS.md of what the project must do, e.g. "Requirement 4"
rule - a numbered statement in RULES.md of how the project must be made and kept, e.g. "Rule 12"
chief developer - the person who alone writes the requirements, named in Rule 2
test - a check of the project, run on every push and listed by its number in TESTS.md, e.g. "Test 15"
log - the development log in documentation/DEVLOG/: what changed in the project, why, and what is left
part - one file of the log, DEVLOG1.md, DEVLOG2.md and so on, each of at most 1000 lines
day - the entry of the log for one date, titled by it, e.g. "2026-11-02", split between parts only if over 1000 lines
section - one change recorded under its day, titled by its time if it was the first written in that minute
decision - a choice made in a section and listed by subject in DECISIONS.md, with a link to that section
question - a numbered point for the chief developer at the end of a section, open until a later section answers it
success criterion - a numbered WCAG 2.2 statement at level A or AA that the interface must meet, e.g. "2.1.1 Keyboard"
human verification - a person's check that a success criterion holds, needed where no test can check it in full
deletion - root level untracked directory where clankers move stuff they want deleted
customer - a client of the cleaning firm, at whose address the cleaning service is performed
shift - a time slot where a cleaning service is performed for a customer
cleaner - an employee which performs the cleaning service for the customer
assignment - when a cleaner is assigned to a shift with a customer
supervisor - the manager overseeing and assigning shifts
account - a username and a password with which a supervisor or a cleaner signs in
guest - the account without a password, which sees what the supervisor sees and changes nothing
landing page - the first page an account sees after signing in
upcoming - of a shift: not yet ended
ongoing - of a shift: begun and not yet ended
coming - of a shift: not yet begun
assigned - the status of a shift that has at least as many cleaners as it needs; otherwise it is unassigned
customers page - the supervisor's page that lists the customers
overview - the list on the customers page, one customer a row, each with its next upcoming shift
cleaners page - the supervisor's page that lists the cleaners
search - to keep in the list of the customers page or the cleaners page only the rows that hold the words typed
sort - to put the rows of such a list in the order of one of its columns, chosen by the heading of that column
page of a list - the rows of such a list shown at once, 50 until 10 or 100 is chosen, after the search and sort
pager - the navigation below such a list that tells the page of a list shown and leads to the page before and after
period - a day, a week from Monday to Sunday, a month of the calendar, or a year
city - the town of a customer's address, or a town a cleaner works in, e.g. "Kerava"
location - a choice of city on the customers page or the cleaners page that keeps only the rows of that city
schedule - the landing page: the shifts of a period laid out by time, each of them ended, ongoing or coming
grid - the schedule's table: hours by cities for a day, hours by days for a week, weeks by days for a month or a year
slot - a cell of the grid of a week: one hour of one day, e.g. Tuesday 09:00
block - a shift drawn as one box over all the hours of its column that it fills
fold - to show in each cell of a grid of hours only how many shifts it holds, because they do not fit the window
unfold - to show, in a folded grid, the shifts of one hour in its row, which grows while the rows below it shrink
expand all - a tick box under a grid of hours, "Laajenna kaikki", that shows every shift and lets the grid scroll
tab - an item on the schedule that chooses its period: day, week, month or year
browse - to move the schedule to the period before or after the one shown, or back to the present one
week number - the number of a week in its year, counted as ISO 8601 counts it, e.g. "Viikko 49"
top bar - the strip at the top of every page, with the name of the program
clock - the date and time of the moment, in the top bar of every page, e.g. "30.11.2026 17:51:32"
side panel - the strip at the left of every page of a signed-in user; a row under the top bar in a narrow window
navigation - the items of the side panel that lead to the schedule and to the lists of customers, cleaners or own shifts
place - the item of the navigation that a page belongs to, `places` in config/app.json
frame - a line around the unfolded row of a grid, the navigation item of the page shown, or, dashed, what is unassigned
one-off shift - a shift added by itself, for one date
recurrence - a weekly recurring shift: a weekday and a time for which a shift is made for a customer every week
absence - a range of dates during which a cleaner cannot have an assignment
blocked - of a cleaner for a shift: not assignable, because of an overlapping shift, an absence or the city
free - of a cleaner for a shift: neither blocked nor already holding an assignment to it
popup - a box that opens above a page, which cannot be used until the box is closed, e.g. to change a shift
calendar - the grid of a month on which the supervisor adds an absence by picking its days
chooser - the search field and the list of five names in which the supervisor picks the cleaner to assign
seat - a place for one cleaner on a shift, held by a cleaner or vacant, shown in the popup of the shift
stepper - the buttons − and + beside a number in a form, e.g. beside how many cleaners a shift needs
regular cleaner - a cleaner preferred for a customer, put on each new shift of that customer when possible
horizon - how many weeks ahead a recurrence makes its shifts, `horizonWeeks` in config/app.json
note - a text that the supervisor keeps about one customer or one cleaner, e.g. "cannot work Mondays"
kind - of a shift: whether it is a one-off shift or was made by a recurrence, each shown by a colour of its own
customer page - the supervisor's page of one customer: their note, the shifts of a week in a grid, their recurrences
cleaner page - the supervisor's page of one cleaner: their note, their absences, the shifts of a week in a grid
locale - a file in locales/ with every text of the pages in one language
view - a file in views/ with the HTML of a page or of a part of one, naming the values and texts to put in it
route - an address of the program, with who may open it and the handler that answers it
handler - the function that answers the requests of one route
asset - a file in public/ that a page loads by an address of its own, such as the style sheet or the font
flag - a picture of a country's flag that stands for a language in the menu of languages
theme - the colours of the pages: light, dark, or auto, which follows the setting of the browser or system
icon - a small one-coloured picture in public/icons/ that stands for a theme or labels a menu
tooltip - the text a browser shows while the pointer rests on something, e.g. "Sulje" on the × of a popup
hourglass - an icon that turns in the middle of the window while a page is loading
seed - a file of fabricated data that fills an empty database, seed/demo.json
fixture - the small seed that the tests use, tests/support/fixture.json
migration - a numbered file in sql/migrations/ that changes the tables of the database once
ledger - the table `migration` of the database, which lists the migrations that the database has had
SQL statement - a text in SQL that the database runs, kept under a name in a file of sql/, e.g. "customer.remove"
driver - the package `postgres`, through which the program and the tests send an SQL statement to the database
built statement - an SQL statement whose text the code put together, instead of reading it whole from a file
browser test - a test that opens a page in a browser without a window and clicks, drags or measures in it
probe - a function of tests/support/probes.js or audit.js that a browser test runs in the page to learn about it
accessibility tree - the role and the name of each part of a page, as a browser tells them to a screen reader
accessibility test - a test of one success criterion on the pages, in tests/accessibility/
session - the time from signing in until signing out, or until 20 hours have passed
warning of a session - a popup that opens one minute before a session ends by itself
skip link - the first link of a page, shown while it has focus, which leads past the top bar to the content
status element - an unseen part of a page; a screen reader says the text that a script writes into it
wrong field - a field of a refused form that was empty or unfit; it is marked and a text beside it says so
