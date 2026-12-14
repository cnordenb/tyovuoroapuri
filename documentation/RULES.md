# Rules

Rule 0: All commits must be made by humans. AI agents may not commit, per policy stated in CONTRIBUTING.md.

Rule 1: The intended UI and behaviour of Työvuoroapuri is defined by REQUIREMENTS.md.

Rule 2: Only the chief developer (Carl Nordenbrink @cnordenb) may modify REQUIREMENTS.md. To others and to AI
agents, REQUIREMENTS.md is read-only.

Rule 3: Must be as easy as possible for humans to maintain with as few steps as possible.

Rule 4: Must have tests to ensure the project still works every push.

Rule 5: A test may test one thing and one thing only. A test must have one of the following purposes: requirement compliance, rule compliance, regression testing for previous bugs. A test may not test something that another test already tests.

Rule 6: Tests will be documented, without excess clutter, text or story-telling, in TESTS.md.

Rule 7: Must keep up-to-date MAINTAINER.md which explains pedagogically for humans how to maintain the project.

Rule 8: MAINTAINER.md should be beginner-friendly, stick to the essential stuff (don't clutter it with unnecessary
details), and have a table of contents. The steps of the most common maintenance task should always be the first
chapter. Never insert content to before that guide.

Rule 9: The project's terms are defined in TERMINOLOGY.md, one term a line of at most 120 characters, each line using
only terms defined above it.

Rule 10: No comments allowed in the code.

Rule 11: No function may exceed 60 LOC. This applies to code.

Rule 12: No LOC may exceed 120 characters. This applies to code.

Rule 13: No file may exceed 400 LOC. This applies to code.

Rule 14: No folder may exceed 7 files. Root may exceptionally contain up to 8 files. This rule does not apply to
documentation/DEVLOG/.

Rule 15: No two files in this project may have identical file name. This rule does not apply to "SKILL.md".

Rule 16: Document development and changes in DEVLOG.

Rule 17: DEVLOG should never refer to any person(s), actor(s) or AI agent(s). Everything is described passively:
something was decided, something was discovered, a question was posed. Never "the chief developer asked" or the like.
Blame is already automatically logged with commits for designated responsibility, there is no need to mention anyone in
DEVLOG. Obvious exceptions that this rule does not apply to: conceptual general actors ("the user"), a file name and not
a person ("MAINTAINER.md").

Rule 18: DEVLOG may not exceed 1000 lines. DEVLOG parts will be DEVLOG1.md, DEVLOG2.md, etc.

Rule 19: Every DEVLOG file needs a table of contents at the start from which the reader can jump to any day.

Rule 20: A DEVLOG entry is always a day (titled date (YYYY-MM-DD)). The entry may have sub-sections timestamped with
hh:mm:ss.

Rule 21: Every new addition to DEVLOG entry must be timestamped with date if it is the first addition of the day and time
hh:mm:ss if first addition of current minute.

Rule 22: When splitting up the DEVLOG and starting a new DEVLOG file, a day entry may never be broken up unless the day itself takes up over 1000 lines. If 1000 lines
is reached, current day entry is moved in its entirety to a new file.

Rule 23: DECISIONS.md must list the decisions made in DEVLOG and refer to the date and time (if available) in the
relevant DEVLOG where each was made.

Rule 25: A test makes one check and tests one thing only. A test is written only to cover a requirement or to catch
again a bug that was found before (a regression test); no test is written for its own sake.

Rule 26: The following is not considered code (contingent on rules 10-13): *.md, *.json, *.txt

Rule 27: A requirement must be one thing and one thing only.  

Rule 28: A requirement must contain the verb "will".  

Rule 29: A requirement must be evaluable with yes or no.  

Rule 30: A requirement may not be a non-functional requirement.

Rule 31: Must have strict data-code separation. No data may occur in code. For the scope of ensuring rule 39 compliance, harness.ts has exemption from this rule.

Rule 32: No user-hostile user interface. Whenever something opens or expands, it is not allowed to cause itself nor other UI components to resize or move on the screen.
Rule 33: Every table must have a primary key.

Rule 34: A column must be NOT NULL unless a missing value has a meaning of its own.

Rule 35: Every foreign key column must be the first column of an index.

Rule 36: A fact that must always hold in the data must be declared in the database, as a key, a constraint or a
trigger. A check made by the code alone is not enough.

Rule 37: A column must have the type made for its value: `bigint` for a key, `date` for a date, `time` for a time of
day, `timestamptz` for a moment, `text` for text.

Rule 38: The database is changed only by the numbered files of `sql/migrations/`, each applied once, in order, in a
transaction of its own. A migration that has been committed is never edited; a correction is a new migration.

Rule 39: Every value of an SQL statement must be a bound parameter. No SQL statement may be built from strings.

Rule 40: A query may not use `SELECT *`, `NOT IN`, `= NULL` or `OFFSET`.

Rule 41: No query that reads may be run once for each row that another query returned.

Rule 42: A check that is followed by a write must be one statement with the write, or lock what it checked, so that
two users writing at once cannot break what Rule 36 declares.

Rule 43: The writes of one action of a user must be made in one transaction, and no transaction may wait for a user.

Rule 44: Every wait on the database must have a limit, set in `config/app.json`: the number of connections, and the
longest time to connect, to run a statement, to wait for a lock and to idle inside a transaction.

Rule 45: Every route must name who may open it, and a request is refused unless its route allows it.

Rule 46: No secret may be in the repository or be written to a log.

Rule 47: A password must be stored only as a salted hash made by a memory-hard function.

Rule 48: Every dependency must be pinned to one exact version, and installed with `npm ci --ignore-scripts`.

Rule 49: The code of the program must pass the TypeScript compiler with `strict` and `noUncheckedIndexedAccess`.

Rule 50: The code may not silence the compiler: no `any`, no non-null assertion (`!`), no type assertion (`as`) but
`as const`, and no `@ts-` directive.

Rule 51: Data that enters the program, from a request or a file, must be checked where it enters.

Rule 52: Every promise must be awaited, returned or have its failure handled.

Rule 53: Only an `Error` may be thrown, and no `catch` may be empty.

Rule 54: The program must finish its open requests and close the database when it is told to stop, and must stop
when an error occurs that no code handles.

Rule 55: The tests that use the database must run on PostgreSQL of the major version the program is installed with.

Rule 56: The program must run on a version of Node.js and of PostgreSQL that still gets security fixes.
