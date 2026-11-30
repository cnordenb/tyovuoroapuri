clanker - non-human developer, AI agent (eg. Claude Code)
requirement - a numbered statement in REQUIREMENTS.md of what the project must do, e.g. "Requirement 4"
rule - a numbered statement in RULES.md of how the project must be made and kept, e.g. "Rule 12"
chief developer - the person who alone writes the requirements, named in Rule 2
test - a check of the project, run on every push and listed by its number in TESTS.md, e.g. "Test 15"
log - the development log in documentation/DEVLOG/: what changed in the project, why, and what is left
part - one file of the log, DEVLOG1.md, DEVLOG2.md and so on, each of at most 1000 lines
day - the entry of the log for one date, titled by it, e.g. "2026-11-02", never split between two parts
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
landing page - the first page an account sees after signing in
upcoming - of a shift: not yet ended
ongoing - of a shift: begun and not yet ended
coming - of a shift: not yet begun
assigned - the status of a shift that has at least as many cleaners as it needs; otherwise it is unassigned
customers page - the supervisor's page that lists the customers
overview - the list on the customers page, one customer a row, each with its next upcoming shift
period - today, this week from Monday to Sunday, or this month of the calendar
schedule - the landing page: the shifts of a period laid out by time, each of them ended, ongoing or coming
grid - the table of the schedule: hours by customers for today, hours by days for the week, weeks by days for the month
tab - an item on the schedule that chooses its period
clock - the weekday, date and time of the moment on the schedule of today, e.g. "Maanantai 30.11.2026 17:51:32"
week number - the number of a week in its year, counted as ISO 8601 counts it, e.g. "Viikko 49"
top bar - the strip at the top of every page, with the name of the program and what leads to other pages
navigation - the items of the top bar that lead to the schedule and to the lists of customers, cleaners or own shifts
place - the item of the navigation that a page belongs to, `places` in config/app.json
one-off shift - a shift added by itself, for one date
recurrence - a weekly recurring shift: a weekday and a time for which a shift is made for a customer every week
absence - a range of dates during which a cleaner cannot have an assignment
blocked - of a cleaner for a shift: not assignable, because of an overlapping shift of theirs or an absence
horizon - how many weeks ahead a recurrence makes its shifts, `horizonWeeks` in config/app.json
locale - a file in locales/ with every text of the pages in one language
view - a file in views/ with the HTML of a page or of a part of one, naming the values and texts to put in it
route - an address of the program, with who may open it and the handler that answers it
handler - the function that answers the requests of one route
asset - a file in public/ that a page loads by an address of its own, such as the style sheet or the font
flag - a picture of a country's flag that stands for a language in the menu of languages
theme - the colours of the pages: light, dark, or auto, which follows the setting of the browser or system
icon - a small one-coloured picture in public/icons/ that stands for a theme or labels a menu
seed - a file of fabricated data that fills an empty database, seed/demo.json
fixture - the small seed that the tests use, tests/support/fixture.json
