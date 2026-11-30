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
assigned - the status of a shift that has at least as many cleaners as it needs; otherwise it is unassigned
overview - the landing page of the supervisor: a list of customers, one a row, each with its next upcoming shift
one-off shift - a shift added by itself, for one date
recurrence - a weekly recurring shift: a weekday and a time for which a shift is made for a customer every week
absence - a range of dates during which a cleaner cannot have an assignment
blocked - of a cleaner for a shift: not assignable, because of an overlapping shift of theirs or an absence
horizon - how many weeks ahead a recurrence makes its shifts, `horizonWeeks` in config/app.json
locale - a file in locales/ with every text of the pages in one language
view - a file in views/ with the HTML of one page, naming the values and the texts to put in it
route - an address of the program, with who may open it and the handler that answers it
handler - the function that answers the requests of one route
asset - a file in public/ that a page loads by an address of its own: the style sheet or a flag
flag - a picture of a country's flag that stands for a language in the menu of languages
seed - a file of fabricated data that fills an empty database, seed/demo.json
fixture - the small seed that the tests use, tests/support/fixture.json
