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
- [Test 7](#test-7): guest opens every page of the supervisor
- [Test 8](#test-8): guest is refused every change
- [Test 9](#test-9): refused change tells the guest why
- [Test 10](#test-10): guest sees the language chosen in the browser
- [Test 11](#test-11): language chosen by the guest is not kept for the account
- [Test 12](#test-12): cleaner sees own shifts
- [Test 13](#test-13): supervisor adds a cleaner
- [Test 14](#test-14): supervisor changes a cleaner
- [Test 15](#test-15): supervisor removes a cleaner
- [Test 16](#test-16): supervisor adds an absence
- [Test 17](#test-17): supervisor removes an absence
- [Test 18](#test-18): customer page shows upcoming shifts
- [Test 19](#test-19): shift states cleaners needed
- [Test 20](#test-20): supervisor assigns a cleaner
- [Test 21](#test-21): supervisor reassigns a shift
- [Test 22](#test-22): overlapping shift blocks assignment
- [Test 23](#test-23): absence blocks assignment
- [Test 24](#test-24): supervisor adds a one-off shift
- [Test 25](#test-25): supervisor adds a weekly recurring shift
- [Test 26](#test-26): recurring shift goes on as time passes
- [Test 27](#test-27): supervisor changes a shift
- [Test 28](#test-28): supervisor removes a shift
- [Test 29](#test-29): supervisor adds a customer
- [Test 30](#test-30): supervisor changes a customer
- [Test 31](#test-31): supervisor removes a customer
- [Test 32](#test-32): Swedish has every text
- [Test 33](#test-33): English has every text
- [Test 34](#test-34): every text key of the views exists
- [Test 35](#test-35): no view holds text of its own
- [Test 36](#test-36): customers page shows every customer
- [Test 37](#test-37): one row for each customer
- [Test 38](#test-38): unassigned customers first
- [Test 39](#test-39): row shows customer since
- [Test 40](#test-40): row shows time of the next upcoming shift
- [Test 41](#test-41): row shows status of the next upcoming shift
- [Test 42](#test-42): shift short of cleaners is unassigned
- [Test 43](#test-43): row opens the customer's page
- [Test 44](#test-44): a week shows the hours 08:00 to 18:00
- [Test 45](#test-45): schedule is viewed by day week or month
- [Test 46](#test-46): schedule is browsed to earlier days weeks and months
- [Test 47](#test-47): schedule is browsed to later days weeks and months
- [Test 48](#test-48): schedule of a day has a column for each city
- [Test 49](#test-49): schedule of a week has a column for each day
- [Test 50](#test-50): schedule of a month has a row for each week
- [Test 51](#test-51): shift on the schedule shows the address of its customer
- [Test 52](#test-52): shift on the schedule shows the city of its customer
- [Test 53](#test-53): schedule marks the shift that is ongoing
- [Test 54](#test-54): period shown is named above the schedule
- [Test 55](#test-55): landing page shows the supervisor a schedule
- [Test 56](#test-56): language is chosen from one dropdown menu
- [Test 57](#test-57): menu of languages shows each flag and own name
- [Test 58](#test-58): every page offers the three themes
- [Test 59](#test-59): top bar shows the current date and time
- [Test 60](#test-60): navigation marks the page the user is on
- [Test 61](#test-61): date is written day month year in every language
- [Test 62](#test-62): closed menu of the top bar shows only an icon or a flag
- [Test 63](#test-63): signed out visitor is shown no navigation
- [Test 64](#test-64): navigation of the supervisor leads to schedule customers and cleaners
- [Test 65](#test-65): navigation of a cleaner leads to schedule and own shifts
- [Test 66](#test-66): navigation marks the list of a page further in
- [Test 67](#test-67): top bar shows the username of the signed in user
- [Test 68](#test-68): signed in user signs out
- [Test 69](#test-69): theme is chosen from one dropdown menu
- [Test 70](#test-70): menu of themes shows each theme by its name
- [Test 71](#test-71): chosen theme is remembered in the browser
- [Test 72](#test-72): language of a signed out visitor is remembered in the browser
- [Test 73](#test-73): user stays on the same page after choosing a language
- [Test 74](#test-74): menus of the top bar mark the current choice
- [Test 75](#test-75): pages are in finnish until another language is chosen
- [Test 76](#test-76): title of a page names the page and the program
- [Test 77](#test-77): failed sign in says that username or password is wrong
- [Test 78](#test-78): failed sign in keeps the username that was typed
- [Test 79](#test-79): username is refused after too many failed sign ins
- [Test 80](#test-80): user is signed out when the session has run out
- [Test 81](#test-81): address that leads nowhere says that the page was not found
- [Test 82](#test-82): address that leads nowhere is answered as missing
- [Test 83](#test-83): cleaner is told they have no right to a supervisor page
- [Test 84](#test-84): page that refuses offers a link to the schedule
- [Test 85](#test-85): alias address redirects to the address of the program
- [Test 86](#test-86): schedule is viewed by year
- [Test 87](#test-87): schedule is browsed to earlier and later years
- [Test 88](#test-88): schedule is browsed back to the present period
- [Test 89](#test-89): choice of the present period is marked
- [Test 90](#test-90): tab leads to the period of the date shown
- [Test 91](#test-91): week number is counted as iso 8601 counts it
- [Test 92](#test-92): shift stands in the row of the hour it begins in
- [Test 93](#test-93): hour outside the usual hours shows when a shift lies in it
- [Test 94](#test-94): shift on the schedule shows its start and end time
- [Test 95](#test-95): schedule marks the shifts that have ended
- [Test 96](#test-96): schedule marks the unassigned shifts for the supervisor
- [Test 97](#test-97): no shift is marked unassigned on the schedule of a cleaner
- [Test 98](#test-98): schedule shows a legend that names its marks
- [Test 99](#test-99): tooltip of a shift states whether it has begun
- [Test 100](#test-100): present day is marked and headed by weekday and date
- [Test 101](#test-101): row of the present hour is marked
- [Test 102](#test-102): shift without a city stands in a last column of its own
- [Test 103](#test-103): day without shifts says that it has none
- [Test 104](#test-104): shift on the schedule does not show its cleaners
- [Test 105](#test-105): address of a shift leads the supervisor to the customer page
- [Test 106](#test-106): cleaner sees a schedule on the landing page
- [Test 107](#test-107): schedule of a cleaner holds only their own shifts
- [Test 108](#test-108): days of an absence are marked on the week of the absent cleaner
- [Test 109](#test-109): number of a day in a month leads to that day
- [Test 110](#test-110): crowded day of a month shows the number of its shifts
- [Test 111](#test-111): crowded day of a month shows the number of its unassigned shifts
- [Test 112](#test-112): days outside the month are left empty
- [Test 113](#test-113): schedule of a year has a part for each month
- [Test 114](#test-114): schedule of a year shows every day of the year
- [Test 115](#test-115): name of a month in a year leads to that month
- [Test 116](#test-116): month in a year shows the number of its shifts
- [Test 117](#test-117): month in a year shows the number of its unassigned shifts
- [Test 118](#test-118): day with a shift is marked in a year
- [Test 119](#test-119): columns of a month in a year are headed by short weekdays
- [Test 120](#test-120): supervisor searches the overview of customers
- [Test 121](#test-121): supervisor searches the list of cleaners
- [Test 122](#test-122): supervisor sorts the overview by a column heading
- [Test 123](#test-123): supervisor sorts the cleaners by a column heading
- [Test 124](#test-124): supervisor narrows the overview to one city
- [Test 125](#test-125): supervisor narrows the cleaners to one city
- [Test 126](#test-126): list shows fifty rows at first
- [Test 127](#test-127): list shows the number of rows chosen
- [Test 128](#test-128): next page shows the rows that follow
- [Test 129](#test-129): previous page leads back to the page before
- [Test 130](#test-130): last page offers only the page before
- [Test 131](#test-131): page tells its number and how many pages there are
- [Test 132](#test-132): search looks through every page
- [Test 133](#test-133): list of cleaners is shown a page at a time
- [Test 134](#test-134): choice of rows offers 10 50 and 100
- [Test 135](#test-135): sorting keeps the number of rows chosen
- [Test 136](#test-136): first page offers only the next page
- [Test 137](#test-137): list that fits on one page has no pager
- [Test 138](#test-138): menu shows the number of rows chosen
- [Test 139](#test-139): heading of a cleaner page says cleaner
- [Test 140](#test-140): cleaner page shows the shifts of the cleaner in a week
- [Test 141](#test-141): supervisor saves a note about a cleaner
- [Test 142](#test-142): supervisor sets the cities a cleaner works in
- [Test 143](#test-143): cleaner is not assigned in a city they do not work in
- [Test 144](#test-144): clicking a day of a month adds an absence of that day
- [Test 145](#test-145): address of a shift on a cleaner page leads to the customer page
- [Test 146](#test-146): heading of a customer page says customer
- [Test 147](#test-147): customer page shows the days of a week
- [Test 148](#test-148): clicking a slot adds a shift of that hour
- [Test 149](#test-149): shift added by a slot needs one cleaner
- [Test 150](#test-150): only assignable cleaners are offered for a shift
- [Test 151](#test-151): customer page has a row for each recurring shift
- [Test 152](#test-152): row of a recurring shift shows weekday time and end date
- [Test 153](#test-153): supervisor changes a recurring shift
- [Test 154](#test-154): supervisor removes a recurring shift
- [Test 155](#test-155): supervisor saves a note about a customer
- [Test 156](#test-156): customer since of a new customer is the day it is added
- [Test 157](#test-157): error of a form stands below its fields and button
- [Test 158](#test-158): every popup has a button that closes it
- [Test 159](#test-159): weekly recurring shift has its shifts made up to the horizon
- [Test 160](#test-160): button that removes a customer stands on the page that changes the customer
- [Test 161](#test-161): note is added and changed in a popup
- [Test 162](#test-162): cleaner page shows cities phone email and username
- [Test 163](#test-163): cleaner page lists only the absences that have not ended
- [Test 164](#test-164): week of a cleaner page is browsed to another week
- [Test 165](#test-165): days of an absence are marked in the week of a cleaner page
- [Test 166](#test-166): no shift is marked unassigned on a cleaner page
- [Test 167](#test-167): calendar is browsed to another month
- [Test 168](#test-168): days of an absence are marked on the calendar
- [Test 169](#test-169): day of an absence is not offered for a new absence
- [Test 170](#test-170): calendar shows the month of an absence after it is added
- [Test 171](#test-171): adding an absence frees the shifts of the cleaner on its days
- [Test 172](#test-172): absence is not saved with a last day before its first
- [Test 173](#test-173): cities offered for a cleaner are the cities of the customers
- [Test 174](#test-174): cleaner is not saved with a username that is taken
- [Test 175](#test-175): cleaner added by the supervisor signs in
- [Test 176](#test-176): empty password keeps the password of a cleaner
- [Test 177](#test-177): removing a cleaner frees the shifts of the cleaner
- [Test 178](#test-178): removing a cleaner removes the account of the cleaner
- [Test 179](#test-179): cleaners page is shown after removing a cleaner
- [Test 180](#test-180): page of a new cleaner is shown after adding the cleaner
- [Test 181](#test-181): row of a cleaner shows cities phone email and username
- [Test 182](#test-182): cleaners are listed by name until a heading is chosen
- [Test 183](#test-183): overview row shows the address of the customer
- [Test 184](#test-184): overview row shows the day of the next shift with its weekday
- [Test 185](#test-185): customer without an upcoming shift says so in the overview
- [Test 186](#test-186): customer without an upcoming shift has the status unassigned
- [Test 187](#test-187): overview is ordered by the next shift within one status
- [Test 188](#test-188): choosing the sorted heading turns the order
- [Test 189](#test-189): sorted heading shows the direction of the sort
- [Test 190](#test-190): list keeps its search when it is sorted
- [Test 191](#test-191): list keeps its sort when it is searched
- [Test 192](#test-192): search of several words keeps the rows that hold every word
- [Test 193](#test-193): search does not tell capital letters from small
- [Test 194](#test-194): search of the cleaners looks in the phone
- [Test 195](#test-195): list with no row left says that nothing was found
- [Test 196](#test-196): choice of location offers all and every city of its list
- [Test 197](#test-197): row without a value comes last in both directions
- [Test 198](#test-198): list of own shifts holds only upcoming shifts
- [Test 199](#test-199): row of own shifts shows day time customer and address
- [Test 200](#test-200): list of own shifts is ordered by time
- [Test 201](#test-201): calendar has a link back to the cleaner page
- [Test 202](#test-202): calendar says how an absence is added
- [Test 203](#test-203): button that removes a cleaner stands on the page that changes the cleaner
- [Test 204](#test-204): customer page shows address contact and customer since
- [Test 205](#test-205): week of a customer page is browsed to another week
- [Test 206](#test-206): customer page shows the week of a shift after it is added
- [Test 207](#test-207): customer page marks the unassigned shifts
- [Test 208](#test-208): ended shift on a customer page has no button that opens a popup
- [Test 209](#test-209): customer page shows a legend that names each kind
- [Test 210](#test-210): unassigned upcoming shift has a button that assigns
- [Test 211](#test-211): customer page says how a shift is added
- [Test 212](#test-212): customer page says when there are no regular cleaners
- [Test 213](#test-213): supervisor adds a regular cleaner to a customer
- [Test 214](#test-214): supervisor removes a regular cleaner from a customer
- [Test 215](#test-215): only cleaners of the city are offered as regular cleaners
- [Test 216](#test-216): new one off shift is assigned the regular cleaners
- [Test 217](#test-217): shift made by a recurring shift is assigned the regular cleaners
- [Test 218](#test-218): new shift is assigned no more regular cleaners than it needs
- [Test 219](#test-219): customer page says when there are no recurring shifts
- [Test 220](#test-220): popup of a one off shift has a tick box for weekly
- [Test 221](#test-221): changing a recurring shift changes its shifts that have not begun
- [Test 222](#test-222): earlier last day removes the later shifts of a recurring shift
- [Test 223](#test-223): removing a recurring shift removes the shifts it made
- [Test 224](#test-224): removing a customer removes the shifts of the customer
- [Test 225](#test-225): customers page is shown after removing a customer
- [Test 226](#test-226): page of a new customer is shown after adding it
- [Test 227](#test-227): popup of a shift shows each assigned cleaner in a seat
- [Test 228](#test-228): popup of a shift shows a vacant seat for each cleaner it lacks
- [Test 229](#test-229): popup of a shift says when no cleaner is free
- [Test 230](#test-230): button that removes a shift stands in its popup
- [Test 231](#test-231): shift is not saved with an end before its start
- [Test 232](#test-232): recurring shift is not saved with an end before its start
- [Test 233](#test-233): shift is not saved as needing no cleaner
- [Test 234](#test-234): customer is not saved without its details
- [Test 235](#test-235): refused form keeps what was typed
- [Test 236](#test-236): refused assignment says why
- [Test 237](#test-237): refused assignment offers a link back to the customer page
- [Test 238](#test-238): changing the time of a shift frees the cleaners it blocks
- [Test 239](#test-239): regular cleaner on a customer page leads to the cleaner page
- [Test 240](#test-240): question before removing is answered with a yes and a no button
- [Test 241](#test-241): search narrows its list while the supervisor types
- [Test 242](#test-242): choice of location narrows its list without a new page
- [Test 243](#test-243): choice of rows changes its list without a new page
- [Test 244](#test-244): address of the page follows a search
- [Test 245](#test-245): one off and recurring shifts have different colours
- [Test 246](#test-246): dragging over slots adds a shift from the first to the last
- [Test 247](#test-247): button of a shift opens a popup for changing it
- [Test 248](#test-248): dragging over days adds an absence from the first to the last
- [Test 249](#test-249): nothing is removed before the supervisor confirms it
- [Test 250](#test-250): button that closes a popup stands at its top right
- [Test 251](#test-251): page behind an open popup does not react
- [Test 252](#test-252): popup closes when the user presses escape
- [Test 253](#test-253): popup closes when the user clicks beside it
- [Test 254](#test-254): cancel button closes a popup
- [Test 255](#test-255): grid whose shifts do not fit the window is folded
- [Test 256](#test-256): row of the present hour is unfolded when the page opens
- [Test 257](#test-257): clicking a row of a folded grid unfolds only that row
- [Test 258](#test-258): clicking the unfolded row folds it again
- [Test 259](#test-259): grid shows every shift while expand all is ticked
- [Test 260](#test-260): lone shift is drawn as a block over its hours
- [Test 261](#test-261): button that assigns opens the list of free cleaners
- [Test 262](#test-262): list of a chooser is narrowed while the supervisor types
- [Test 263](#test-263): picking a cleaner in a vacant seat assigns the cleaner at once
- [Test 264](#test-264): swapping a cleaner asks first and names both cleaners
- [Test 265](#test-265): button fills in a generated password with a letter of every kind
- [Test 266](#test-266): generated password is shown as readable text
- [Test 267](#test-267): stepper raises the number of cleaners a shift needs
- [Test 268](#test-268): last day of a new recurring shift shows only while weekly is ticked
- [Test 269](#test-269): clicking the block of an assigned shift opens its popup
- [Test 270](#test-270): answering no leaves the popup of the shift open
- [Test 271](#test-271): expand all can be ticked on a customer page
- [Test 272](#test-272): menu of the top bar closes on a click outside it
- [Test 273](#test-273): top bar stays in view when the content is scrolled
- [Test 274](#test-274): sign in form is centred across the window
- [Test 275](#test-275): name of the program stands in the middle of the top bar
- [Test 276](#test-276): period shown is named in the middle
- [Test 277](#test-277): every text is set in nunito sans bold
- [Test 278](#test-278): font of the texts is loaded
- [Test 279](#test-279): dark theme is white on dark blue
- [Test 280](#test-280): light theme is dark blue on white
- [Test 281](#test-281): automatic theme follows the setting of the system
- [Test 282](#test-282): scrollbar is shown wherever a part scrolls
- [Test 283](#test-283): save button is blue beside a cancel button
- [Test 284](#test-284): recurring shifts stand at the left of the week in a wide window
- [Test 285](#test-285): regular cleaners stand at the right of the week in a wide window
- [Test 286](#test-286): absences stand at the right of the week in a wide window
- [Test 287](#test-287): navigation stands in a side panel at the left
- [Test 288](#test-288): side panel is a row under the top bar in a narrow window
- [Test 289](#test-289): side panel stays in view when the content is scrolled
- [Test 290](#test-290): open menu of the top bar lies over the content
- [Test 291](#test-291): opening one menu of the top bar closes the other
- [Test 292](#test-292): clock goes on without the page being loaded anew
- [Test 293](#test-293): clock stands to the right of the name of the program
- [Test 294](#test-294): sign in form stands above the middle of the height
- [Test 295](#test-295): tabs stand in the middle of the line of the heading
- [Test 296](#test-296): day in a year shows the number of its shifts in a wide window
- [Test 297](#test-297): hourglass turns when a page is left
- [Test 298](#test-298): no hourglass shows on a page that has loaded
- [Test 299](#test-299): hourglass does not keep the user from clicking
- [Test 300](#test-300): headings of a list stay in view when the list is scrolled
- [Test 301](#test-301): status in the overview has one colour for assigned and another for unassigned
- [Test 302](#test-302): item of the navigation of the page shown has a frame
- [Test 303](#test-303): unfolded row has a frame
- [Test 304](#test-304): popup is laid over a darkened page
- [Test 305](#test-305): guest signs in with the password left empty
- [Test 306](#test-306): text of a failed sign in is seen without scrolling

Accessibility tests:

- [Test 307](#test-307): every page has a title
- [Test 308](#test-308): every page states a language that the program offers
- [Test 309](#test-309): every page has one main part
- [Test 310](#test-310): every page has one main heading
- [Test 311](#test-311): no page skips a level of heading
- [Test 312](#test-312): no control has a place of its own in the order of focus
- [Test 313](#test-313): no page uses an id twice
- [Test 314](#test-314): every heading cell of a table says what it heads
- [Test 315](#test-315): button of a language is marked as being in that language
- [Test 316](#test-316): fields of the sign in form state their purpose
- [Test 317](#test-317): no style sheet locks the orientation of the window
- [Test 318](#test-318): session lasts at least twenty hours
- [Test 319](#test-319): first link of every page leads to its main part
- [Test 320](#test-320): no two navigations of a page share a name
- [Test 321](#test-321): pages of two customers have different titles
- [Test 322](#test-322): today is marked as the present date in every grid
- [Test 323](#test-323): day of the year with shifts says so in words
- [Test 324](#test-324): heading of a weekday of the year gives its whole name
- [Test 325](#test-325): block says its state and kind in words
- [Test 326](#test-326): day of an absence says so in words
- [Test 327](#test-327): page with a required field says how such fields are marked
- [Test 328](#test-328): refused form marks the field that is wrong
- [Test 329](#test-329): field that is wrong is tied to words that say what it needs
- [Test 330](#test-330): shift refused for its times is told so in words
- [Test 331](#test-331): refused form of a cleaner marks the field that is wrong
- [Test 332](#test-332): every image has a text alternative
- [Test 333](#test-333): every link has a name
- [Test 334](#test-334): every button has a name
- [Test 335](#test-335): every field of a page has a label
- [Test 336](#test-336): every field of a popup has a label
- [Test 337](#test-337): every open popup has a name
- [Test 338](#test-338): text of the light theme stands out from its background
- [Test 339](#test-339): text of the dark theme stands out from its background
- [Test 340](#test-340): edge of every field stands out from the page
- [Test 341](#test-341): every target is large enough or stands apart
- [Test 342](#test-342): every control shows that it has focus
- [Test 343](#test-343): no control with focus is wholly hidden by other content
- [Test 344](#test-344): everything made to be clicked can take focus
- [Test 345](#test-345): name of a control holds its visible label
- [Test 346](#test-346): button that unfolds a row tells whether the row is open
- [Test 347](#test-347): no page scrolls sideways in a window 320 pixels wide
- [Test 348](#test-348): no text is cut off at twice the size
- [Test 349](#test-349): no text is cut off by wider spacing
- [Test 350](#test-350): every target is large enough in a narrow window
- [Test 351](#test-351): content keeps room in a narrow and low window
- [Test 352](#test-352): menu names what it chooses
- [Test 353](#test-353): search announces how many rows it leaves
- [Test 354](#test-354): popup warns before the session ends
- [Test 355](#test-355): chooser tells that its list is open
- [Test 356](#test-356): escape closes the list of a chooser and leaves its popup open
- [Test 357](#test-357): escape gives up a drag over slots
- [Test 358](#test-358): block of an unassigned shift has a dashed frame
- [Test 359](#test-359): fills of unassigned and ended stand out in the dark theme
- [Test 360](#test-360): every table has a name
- [Test 361](#test-361): no field is named with the star of a required field
- [Test 362](#test-362): no field is named with the text of a button
- [Test 363](#test-363): row of a month is headed by the word week and its number
- [Test 364](#test-364): every control without words has a tooltip
- [Test 365](#test-365): icons beside the menus of the top bar are named
- [Test 366](#test-366): item of a navigation that marks where the user is is reached by tab

Maintainability tests:

- [Test 367](#test-367): no comments in the code
- [Test 368](#test-368): no function over 60 lines
- [Test 369](#test-369): no data in the code
- [Test 370](#test-370): every table has a primary key
- [Test 371](#test-371): every foreign key column starts an index
- [Test 372](#test-372): every column has the type made for its value
- [Test 373](#test-373): migration is applied only once
- [Test 374](#test-374): no query uses a form the rules forbid
- [Test 375](#test-375): every wait on the database has a limit
- [Test 376](#test-376): every dependency is pinned to an exact version
- [Test 377](#test-377): no code silences the compiler
- [Test 378](#test-378): no promise is left adrift
- [Test 379](#test-379): only errors are thrown
- [Test 380](#test-380): no catch is empty

## Test 1

### File residence:
`tests/access.test.ts`, lines 17-21

### Purpose:
Verify that the right username and password sign a user in (Req. 7).

### Assertion expectation:
Sending the supervisor's username and password to the sign-in page redirects to the landing page.

## Test 2

### File residence:
`tests/access.test.ts`, lines 23-27

### Purpose:
Verify that a username with a wrong password does not sign a user in (Req. 7).

### Assertion expectation:
Sending the supervisor's username with another password answers 422, the sign-in page again.

## Test 3

### File residence:
`tests/access.test.ts`, lines 29-33

### Purpose:
Verify that a signed-out visitor is shown only the sign-in page (Req. 8).

### Assertion expectation:
A signed-out request for the landing page redirects to `/signin`.

## Test 4

### File residence:
`tests/access.test.ts`, lines 35-41

### Purpose:
Verify that a cleaner cannot open supervisor pages (Req. 10).

### Assertion expectation:
A cleaner's request for the page of a customer answers 403.

## Test 5

### File residence:
`tests/access.test.ts`, lines 43-46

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
`tests/access.test.ts`, lines 58-63

### Purpose:
Verify that the guest sees every page that the supervisor sees.

### Assertion expectation:
Signed in as the guest, each of the 13 pages of the supervisor in `audit.supervisor` answers with status 200.

## Test 8

### File residence:
`tests/access.test.ts`, lines 65-76

### Purpose:
Verify that the guest can change nothing.

### Assertion expectation:
Every form of those 13 pages but sign-out, language and theme, posted by the guest, answers with status 403.

## Test 9

### File residence:
`tests/access.test.ts`, lines 78-81

### Purpose:
Verify that a refused change tells the guest that the guest can only look.

### Assertion expectation:
The answer to a post of the guest to `/customers/new` holds the text `notice.guest` of `locales/fi.json`.

## Test 10

### File residence:
`tests/access.test.ts`, lines 83-87

### Purpose:
Verify that the guest sees the language chosen in the browser.

### Assertion expectation:
After the guest chooses Swedish, the landing page has `lang="sv"`.

## Test 11

### File residence:
`tests/access.test.ts`, lines 89-94

### Purpose:
Verify that the language one guest chooses does not change it for the next guest.

### Assertion expectation:
After the guest chooses Swedish and the cookies are dropped, a new sign-in of the guest has `lang="fi"`.

## Test 12

### File residence:
`tests/cleaners.test.ts`, lines 12-21

### Purpose:
Verify that a cleaner sees a list of the shifts assigned to them (Req. 9).

### Assertion expectation:
The cleaner's page `/myshifts` lists exactly the customers whose upcoming shifts the fixture gives that cleaner.

## Test 13

### File residence:
`tests/cleaners.test.ts`, lines 23-28

### Purpose:
Verify that the supervisor can add a cleaner (Req. 27).

### Assertion expectation:
The list of cleaners has one row more after the form of a new cleaner is sent.

## Test 14

### File residence:
`tests/cleaners.test.ts`, lines 30-36

### Purpose:
Verify that the supervisor can change a cleaner (Req. 28).

### Assertion expectation:
The cleaner's page shows the new email after the change form is sent.

## Test 15

### File residence:
`tests/cleaners.test.ts`, lines 38-44

### Purpose:
Verify that the supervisor can remove a cleaner (Req. 29).

### Assertion expectation:
The list of cleaners has one row fewer after the remove form on the page that changes the cleaner is sent.

## Test 16

### File residence:
`tests/cleaners.test.ts`, lines 46-53

### Purpose:
Verify that the supervisor can add an absence of a cleaner as a range of dates (Req. 22).

### Assertion expectation:
The cleaner's page lists one absence more after a first and a last date are sent.

## Test 17

### File residence:
`tests/cleaners.test.ts`, lines 55-60

### Purpose:
Verify that the supervisor can remove an absence (Req. 23).

### Assertion expectation:
The cleaner's page lists one absence fewer after the absence's remove form is sent.

## Test 18

### File residence:
`tests/customer.test.ts`, lines 30-33

### Purpose:
Verify that a customer page lists the upcoming shifts of the customer (Req. 11).

### Assertion expectation:
The first customer's page shows as many upcoming shifts as the fixture gives it shifts that are not in the past.

## Test 19

### File residence:
`tests/customer.test.ts`, lines 35-38

### Purpose:
Verify that a shift states how many cleaners it needs (Req. 16).

### Assertion expectation:
The "needed" cells of the second customer's page equal the `cleaners_needed` of its shifts in the fixture.

## Test 20

### File residence:
`tests/customer.test.ts`, lines 40-45

### Purpose:
Verify that the supervisor can assign a cleaner to a shift on the customer page (Req. 6).

### Assertion expectation:
After the assign form is sent with a free cleaner, the shift's "assigned" list holds that cleaner's name.

## Test 21

### File residence:
`tests/customer.test.ts`, lines 47-53

### Purpose:
Verify that the supervisor can reassign a shift to another cleaner on the customer page (Req. 6).

### Assertion expectation:
After the form of the held seat is sent with another cleaner, the "assigned" list holds only the new cleaner.

## Test 22

### File residence:
`tests/customer.test.ts`, lines 55-61

### Purpose:
Verify that a cleaner is not assignable to a shift that overlaps another shift of theirs (Req. 20).

### Assertion expectation:
After the assign form is sent with such a cleaner, the "assigned" list still holds only the earlier cleaner.

## Test 23

### File residence:
`tests/customer.test.ts`, lines 63-69

### Purpose:
Verify that a cleaner is not assignable to a shift during an absence of theirs (Req. 21).

### Assertion expectation:
After the assign form is sent with a cleaner absent that day, the shift's "assigned" list is still empty.

## Test 24

### File residence:
`tests/customer.test.ts`, lines 71-76

### Purpose:
Verify that the supervisor can add a one-off shift to a customer (Req. 12).

### Assertion expectation:
The customer's page shows one upcoming shift more after the form of one of its slots is sent.

## Test 25

### File residence:
`tests/customer.test.ts`, lines 78-82

### Purpose:
Verify that the supervisor can add a weekly recurring shift to a customer (Req. 13).

### Assertion expectation:
A shift changed with "repeat" gives one recurring shift in this week and each week up to the horizon, none after.

## Test 26

### File residence:
`tests/customer.test.ts`, lines 84-90

### Purpose:
Verify that a weekly recurring shift goes on being made as time passes (Req. 13).

### Assertion expectation:
A week later it shows one in that week and in each week up to the new horizon, and none after it.

## Test 27

### File residence:
`tests/customer.test.ts`, lines 92-97

### Purpose:
Verify that the supervisor can change a shift (Req. 14).

### Assertion expectation:
The customer's first upcoming shift shows the new start time after its form of changes is sent.

## Test 28

### File residence:
`tests/customer.test.ts`, lines 99-104

### Purpose:
Verify that the supervisor can remove a shift (Req. 15).

### Assertion expectation:
The customer's page shows one upcoming shift fewer after the shift's remove form is sent.

## Test 29

### File residence:
`tests/customer.test.ts`, lines 106-111

### Purpose:
Verify that the supervisor can add a customer (Req. 24).

### Assertion expectation:
The overview has one row more after the form of a new customer is sent.

## Test 30

### File residence:
`tests/customer.test.ts`, lines 113-118

### Purpose:
Verify that the supervisor can change a customer (Req. 25).

### Assertion expectation:
The customer's page shows the new address after the change form is sent.

## Test 31

### File residence:
`tests/customer.test.ts`, lines 120-125

### Purpose:
Verify that the supervisor can remove a customer (Req. 26).

### Assertion expectation:
The overview has one row fewer after the remove form on the page that changes the customer is sent.

## Test 32

### File residence:
`tests/locales.test.ts`, lines 29-31

### Purpose:
Verify that Työvuoroapuri is fully localised to Swedish (Req. 0).

### Assertion expectation:
The keys of `locales/sv.json` are exactly the keys of `locales/fi.json`.

## Test 33

### File residence:
`tests/locales.test.ts`, lines 33-35

### Purpose:
Verify that Työvuoroapuri is fully localised to English (Req. 0).

### Assertion expectation:
The keys of `locales/en.json` are exactly the keys of `locales/fi.json`.

## Test 34

### File residence:
`tests/locales.test.ts`, lines 37-40

### Purpose:
Verify that every text the views ask for exists, so no page lacks a text (Req. 0).

### Assertion expectation:
Every `{{t key}}` in `views/` names a key of `locales/fi.json`, or the start of keys where its end varies.

## Test 35

### File residence:
`tests/locales.test.ts`, lines 42-45

### Purpose:
Enforce that views hold no text of their own, so every text is localised (Req. 0, Rule 31).

### Assertion expectation:
With its tags and `{{...}}` taken out, no file in `views/` has a letter left.

## Test 36

### File residence:
`tests/overview.test.ts`, lines 19-22

### Purpose:
Verify that the overview of customers is on a page of its own (Req. 51).

### Assertion expectation:
Every customer of the fixture starts a row of the overview on the supervisor's page `/customers`.

## Test 37

### File residence:
`tests/overview.test.ts`, lines 24-26

### Purpose:
Verify that the overview is a list with one customer per row (Req. 3).

### Assertion expectation:
The overview has as many rows as the fixture has customers.

## Test 38

### File residence:
`tests/overview.test.ts`, lines 28-31

### Purpose:
Verify that the overview is sorted by whether a cleaner has been assigned (Req. 2).

### Assertion expectation:
In the order of the rows, no assigned customer comes before an unassigned one.

## Test 39

### File residence:
`tests/overview.test.ts`, lines 33-36

### Purpose:
Verify that a customer entry in the overview includes customer since (Req. 4).

### Assertion expectation:
The first customer's row holds its `customer_since` of the fixture, written as DD.MM.YYYY.

## Test 40

### File residence:
`tests/overview.test.ts`, lines 38-41

### Purpose:
Verify that the time of shift in the overview is that of the next upcoming shift (Req. 4, 18).

### Assertion expectation:
The first customer's row holds the start time of its first shift that is not in the past.

## Test 41

### File residence:
`tests/overview.test.ts`, lines 43-45

### Purpose:
Verify that the status in the overview is that of the next upcoming shift (Req. 4, 19).

### Assertion expectation:
The first customer's row ends in the text for assigned, although a later shift of it has no cleaner.

## Test 42

### File residence:
`tests/overview.test.ts`, lines 47-49

### Purpose:
Verify that a shift counts as assigned only when it has the number of cleaners it needs (Req. 17).

### Assertion expectation:
The second customer's row ends in the text for unassigned: its shift needs 2 cleaners and has 1.

## Test 43

### File residence:
`tests/overview.test.ts`, lines 51-55

### Purpose:
Verify that the supervisor can click a customer entry to open its page (Req. 5).

### Assertion expectation:
Following the link of the first customer's row gives a page that holds that customer's address.

## Test 44

### File residence:
`tests/periods.test.ts`, lines 35-38

### Purpose:
Verify that a schedule with time of day slots shows 08:00 to 18:00 (Req. 47).

### Assertion expectation:
A week without shifts has exactly the ten rows 08:00, 09:00 and so on to 17:00, whose slot ends at 18:00.

## Test 45

### File residence:
`tests/periods.test.ts`, lines 40-48

### Purpose:
Verify that the schedule is viewed by day week or month (Req. 42, 97).

### Assertion expectation:
On `/day`, `/week` and `/month` the marked tab reads "Päivä", "Viikko" and "Kuukausi".

## Test 46

### File residence:
`tests/periods.test.ts`, lines 50-52

### Purpose:
Verify that the schedule is browsed to earlier days weeks and months (Req. 43, 99, 101).

### Assertion expectation:
The "earlier" links lead to "maanantai 30.11.2026", "Viikko 48" and "marraskuu 2026".

## Test 47

### File residence:
`tests/periods.test.ts`, lines 54-56

### Purpose:
Verify that the schedule is browsed to later days weeks and months (Req. 43).

### Assertion expectation:
The "later" links lead to "keskiviikko 02.12.2026", "Viikko 50" and "tammikuu 2027".

## Test 48

### File residence:
`tests/periods.test.ts`, lines 58-62

### Purpose:
Verify that the schedule of a day has a column for each city (Req. 44, 117).

### Assertion expectation:
The columns of the next day are "Espoo" and "Helsinki", in that order.

## Test 49

### File residence:
`tests/periods.test.ts`, lines 64-70

### Purpose:
Verify that the schedule of a week has a column for each day (Req. 45, 116).

### Assertion expectation:
The headings of the week link to its seven days, 30.11.2026 to 06.12.2026.

## Test 50

### File residence:
`tests/periods.test.ts`, lines 72-76

### Purpose:
Verify that the schedule of a month has a row for each week (Req. 46, 139, 140).

### Assertion expectation:
The rows of December 2026 link to the weeks 49, 50, 51, 52 and 53.

## Test 51

### File residence:
`tests/periods.test.ts`, lines 78-82

### Purpose:
Verify that a shift on the schedule shows the address of its customer (Req. 48).

### Assertion expectation:
A shift of the next day holds "Koekatu 1, 00100".

## Test 52

### File residence:
`tests/periods.test.ts`, lines 84-87

### Purpose:
Verify that a shift on the schedule shows the city of its customer (Req. 49).

### Assertion expectation:
A shift of the week holds "Helsinki" as its city.

## Test 53

### File residence:
`tests/periods.test.ts`, lines 89-94

### Purpose:
Verify that the schedule marks the shift that is ongoing (Req. 50).

### Assertion expectation:
A shift added for 08:00 to 10:00 today is the one shift of the class `ongoing` at 08:00.

## Test 54

### File residence:
`tests/periods.test.ts`, lines 96-99

### Purpose:
Verify that the period shown is named above the schedule (Req. 86, 100).

### Assertion expectation:
The week of the stopped clock is named "Viikko 49".

## Test 55

### File residence:
`tests/pages/bar.test.ts`, lines 37-40

### Purpose:
Verify that the landing page shows the supervisor a schedule (Req. 1).

### Assertion expectation:
The heading of `/` reads "Aikataulu" for the supervisor.

## Test 56

### File residence:
`tests/pages/bar.test.ts`, lines 42-46

### Purpose:
Verify that the language is chosen from one dropdown menu (Req. 34).

### Assertion expectation:
One menu of the sign-in page holds the buttons of the languages.

## Test 57

### File residence:
`tests/pages/bar.test.ts`, lines 48-53

### Purpose:
Verify that the menu of languages shows each flag and own name (Req. 35).

### Assertion expectation:
Each language button holds its flag and its own name: "Suomi", "Svenska", "English".

## Test 58

### File residence:
`tests/pages/bar.test.ts`, lines 55-59

### Purpose:
Verify that every page offers the three themes (Req. 36).

### Assertion expectation:
No page reached by a visitor, a cleaner or the supervisor lacks the three theme buttons.

## Test 59

### File residence:
`tests/pages/bar.test.ts`, lines 61-64

### Purpose:
Verify that the top bar shows the current date and time (Req. 37).

### Assertion expectation:
The clock of the sign-in page reads "01.12.2026" and "08:00:00".

## Test 60

### File residence:
`tests/pages/bar.test.ts`, lines 66-70

### Purpose:
Verify that the navigation marks the page the user is on (Req. 38).

### Assertion expectation:
On `/customers` the navigation marks the link "Asiakkaat" as the current page, and nothing else.

## Test 61

### File residence:
`tests/pages/bar.test.ts`, lines 72-80

### Purpose:
Verify that the date is written day month year in every language (Req. 41).

### Assertion expectation:
The clock shows "01.12.2026" in Finnish, in Swedish and in English.

## Test 62

### File residence:
`tests/pages/bar.test.ts`, lines 82-86

### Purpose:
Verify that the closed menu of the top bar shows only an icon or a flag (Req. 84).

### Assertion expectation:
The summary of each of the two menus holds no text.

## Test 63

### File residence:
`tests/pages/bar.test.ts`, lines 88-91

### Purpose:
Verify that a signed-out visitor is shown no navigation (Req. 249).

### Assertion expectation:
The sign-in page has no side panel.

## Test 64

### File residence:
`tests/pages/bar.test.ts`, lines 93-97

### Purpose:
Verify that the navigation of the supervisor leads to schedule customers and cleaners (Req. 250).

### Assertion expectation:
On a customer page the side panel links to `/`, `/customers` and `/cleaners`.

## Test 65

### File residence:
`tests/pages/bar.test.ts`, lines 99-102

### Purpose:
Verify that the navigation of a cleaner leads to schedule and own shifts (Req. 251).

### Assertion expectation:
The side panel of a cleaner reads "Aikataulu" and "Omat työvuorot" only.

## Test 66

### File residence:
`tests/pages/bar.test.ts`, lines 104-108

### Purpose:
Verify that the navigation marks the list of a page further in (Req. 254).

### Assertion expectation:
On a customer page the link "Asiakkaat" is marked and still a link.

## Test 67

### File residence:
`tests/pages/bar.test.ts`, lines 110-114

### Purpose:
Verify that the top bar shows the username of the signed-in user (Req. 255).

### Assertion expectation:
The top bar holds "esimies" when the supervisor is signed in.

## Test 68

### File residence:
`tests/pages/bar.test.ts`, lines 116-120

### Purpose:
Verify that a signed-in user signs out (Req. 256).

### Assertion expectation:
After signing out, `/` sends the user to the sign-in page.

## Test 69

### File residence:
`tests/pages/bar.test.ts`, lines 122-126

### Purpose:
Verify that the theme is chosen from one dropdown menu (Req. 260).

### Assertion expectation:
One menu of the sign-in page holds the buttons of the themes.

## Test 70

### File residence:
`tests/pages/bar.test.ts`, lines 128-132

### Purpose:
Verify that the menu of themes shows each theme by its name (Req. 261).

### Assertion expectation:
The theme buttons read "Automaattinen", "Tumma" and "Vaalea".

## Test 71

### File residence:
`tests/pages/bar.test.ts`, lines 134-138

### Purpose:
Verify that the chosen theme is remembered in the browser (Req. 262).

### Assertion expectation:
After choosing the dark theme the next page has `data-theme="dark"`.

## Test 72

### File residence:
`tests/pages/bar.test.ts`, lines 140-144

### Purpose:
Verify that the language of a signed-out visitor is remembered in the browser (Req. 265).

### Assertion expectation:
After a visitor chooses Swedish the sign-in page is in Swedish.

## Test 73

### File residence:
`tests/pages/bar.test.ts`, lines 146-149

### Purpose:
Verify that a user stays on the same page after choosing a language (Req. 266).

### Assertion expectation:
Choosing a language on `/customers` leads back to `/customers`.

## Test 74

### File residence:
`tests/pages/bar.test.ts`, lines 151-155

### Purpose:
Verify that the menus of the top bar mark the current choice (Req. 267).

### Assertion expectation:
Each of the two menus marks exactly one button as current.

## Test 75

### File residence:
`tests/pages/bar.test.ts`, lines 157-160

### Purpose:
Verify that the pages are in Finnish until another language is chosen (Req. 272).

### Assertion expectation:
The sign-in page of a new visitor is in Finnish.

## Test 76

### File residence:
`tests/pages/bar.test.ts`, lines 162-166

### Purpose:
Verify that the title of a page names the page and the program (Req. 273).

### Assertion expectation:
The title of the sign-in page is "Kirjaudu sisään – Työvuoroapuri".

## Test 77

### File residence:
`tests/pages/bar.test.ts`, lines 168-170

### Purpose:
Verify that a failed sign-in says that username or password is wrong (Req. 307).

### Assertion expectation:
A wrong password answers "Väärä käyttäjätunnus tai salasana."

## Test 78

### File residence:
`tests/pages/bar.test.ts`, lines 172-174

### Purpose:
Verify that a failed sign-in keeps the username that was typed (Req. 308).

### Assertion expectation:
The page after a wrong password holds the username in its field.

## Test 79

### File residence:
`tests/pages/bar.test.ts`, lines 176-180

### Purpose:
Verify that a username is refused after too many failed sign-ins (Req. 309).

### Assertion expectation:
After five wrong passwords the right one answers "Liian monta yritystä."

## Test 80

### File residence:
`tests/pages/bar.test.ts`, lines 182-186

### Purpose:
Verify that a user is signed out when the session has run out (Req. 310).

### Assertion expectation:
A week later `/` sends the user to the sign-in page.

## Test 81

### File residence:
`tests/pages/bar.test.ts`, lines 188-191

### Purpose:
Verify that an address that leads nowhere says that the page was not found (Req. 312).

### Assertion expectation:
`/nowhere` answers "Sivua ei löytynyt."

## Test 82

### File residence:
`tests/pages/bar.test.ts`, lines 193-196

### Purpose:
Verify that an address that leads nowhere is answered as missing (Req. 312).

### Assertion expectation:
`/nowhere` answers with the status 404.

## Test 83

### File residence:
`tests/pages/bar.test.ts`, lines 198-201

### Purpose:
Verify that a cleaner is told they have no right to a supervisor page (Req. 313).

### Assertion expectation:
`/customers` answers a cleaner "Sinulla ei ole oikeutta tähän sivuun."

## Test 84

### File residence:
`tests/pages/bar.test.ts`, lines 203-206

### Purpose:
Verify that a page that refuses offers a link to the schedule (Req. 314).

### Assertion expectation:
The refusal links "Aikatauluun" to `/`.

## Test 85

### File residence:
`tests/pages/bar.test.ts`, lines 208-213

### Purpose:
Verify that the alias address redirects to the address of the program (Req. 32).

### Assertion expectation:
A request for `/tyovuoroapuri/signin` is answered with the location `/ty%C3%B6vuoroapuri/signin`.

## Test 86

### File residence:
`tests/pages/calendar.test.ts`, lines 43-46

### Purpose:
Verify that the schedule is viewed by year (Req. 93).

### Assertion expectation:
`/year` holds one list with the id `schedule`.

## Test 87

### File residence:
`tests/pages/calendar.test.ts`, lines 48-56

### Purpose:
Verify that the schedule is browsed to earlier and later years (Req. 94, 102).

### Assertion expectation:
The "earlier" and "later" links of 2026 lead to "2025" and "2027".

## Test 88

### File residence:
`tests/pages/calendar.test.ts`, lines 58-61

### Purpose:
Verify that the schedule is browsed back to the present period (Req. 95).

### Assertion expectation:
A week of 2027 links "Tämä viikko" to `/week`.

## Test 89

### File residence:
`tests/pages/calendar.test.ts`, lines 63-67

### Purpose:
Verify that the choice of the present period is marked (Req. 96).

### Assertion expectation:
On `/week` the navigation "Selaa" marks the link "Tämä viikko" as the current page, and nothing else.

## Test 90

### File residence:
`tests/pages/calendar.test.ts`, lines 69-73

### Purpose:
Verify that the tab leads to the period of the date shown (Req. 98).

### Assertion expectation:
On the day 02.12.2026 the tab "Viikko" leads to `/week/2026/12/02`.

## Test 91

### File residence:
`tests/pages/calendar.test.ts`, lines 75-78

### Purpose:
Verify that a week number is counted as ISO 8601 counts it (Req. 103).

### Assertion expectation:
The week of 01.01.2027 is named "Viikko 53".

## Test 92

### File residence:
`tests/pages/calendar.test.ts`, lines 80-86

### Purpose:
Verify that a shift stands in the row of the hour it begins in (Req. 104).

### Assertion expectation:
The rows of the next day that hold shifts are 09:00 and 10:00, although both shifts last two hours.

## Test 93

### File residence:
`tests/pages/calendar.test.ts`, lines 92-95

### Purpose:
Verify that an hour outside the usual hours shows when a shift lies in it (Req. 105).

### Assertion expectation:
The first row of the week is 07:00, for the shift 07:00 to 09:00.

## Test 94

### File residence:
`tests/pages/calendar.test.ts`, lines 97-100

### Purpose:
Verify that a shift on the schedule shows its start and end time (Req. 106).

### Assertion expectation:
A shift of the next day reads "09:00–11:00".

## Test 95

### File residence:
`tests/pages/calendar.test.ts`, lines 102-106

### Purpose:
Verify that the schedule marks the shifts that have ended (Req. 107).

### Assertion expectation:
One shift of the week has the class `ended`: the one of the day before.

## Test 96

### File residence:
`tests/pages/calendar.test.ts`, lines 108-111

### Purpose:
Verify that the schedule marks the unassigned shifts for the supervisor (Req. 108).

### Assertion expectation:
Four shifts of the week carry the mark "Avoin".

## Test 97

### File residence:
`tests/pages/calendar.test.ts`, lines 113-117

### Purpose:
Verify that no shift is marked unassigned on the schedule of a cleaner (Req. 109).

### Assertion expectation:
The week of Bertil holds one shift and no mark, though that shift lacks a cleaner.

## Test 98

### File residence:
`tests/pages/calendar.test.ts`, lines 119-123

### Purpose:
Verify that the schedule shows a legend that names its marks (Req. 111).

### Assertion expectation:
The legend of the week lists `open`, `ongoing` and `ended`.

## Test 99

### File residence:
`tests/pages/calendar.test.ts`, lines 125-128

### Purpose:
Verify that the tooltip of a shift states whether it has begun (Req. 112).

### Assertion expectation:
The first shift of the next day has the title "Ei alkanut".

## Test 100

### File residence:
`tests/pages/calendar.test.ts`, lines 130-134

### Purpose:
Verify that the present day is marked and headed by weekday and date (Req. 113, 115).

### Assertion expectation:
The one marked heading of the week reads "tiistai 01.12.2026".

## Test 101

### File residence:
`tests/pages/calendar.test.ts`, lines 136-140

### Purpose:
Verify that the row of the present hour is marked (Req. 114).

### Assertion expectation:
The one row of the class `now` is 08:00.

## Test 102

### File residence:
`tests/pages/calendar.test.ts`, lines 142-148

### Purpose:
Verify that a shift without a city stands in a last column of its own (Req. 118).

### Assertion expectation:
A shift at "Koeranta 9" puts the column "Muu" last.

## Test 103

### File residence:
`tests/pages/calendar.test.ts`, lines 150-153

### Purpose:
Verify that a day without shifts says that it has none (Req. 119).

### Assertion expectation:
The day 15.12.2026 reads "Ei työvuoroja tällä ajanjaksolla."

## Test 104

### File residence:
`tests/pages/calendar.test.ts`, lines 155-158

### Purpose:
Verify that a shift on the schedule does not show its cleaners (Req. 120).

### Assertion expectation:
The next day does not hold the name of Aino, who is assigned on it.

## Test 105

### File residence:
`tests/pages/calendar.test.ts`, lines 160-165

### Purpose:
Verify that the address of a shift leads the supervisor to the customer page (Req. 121).

### Assertion expectation:
The address "Koekatu 1, 00100" links to the page of its customer.

## Test 106

### File residence:
`tests/pages/calendar.test.ts`, lines 167-170

### Purpose:
Verify that a cleaner sees a schedule on the landing page (Req. 122).

### Assertion expectation:
The heading of `/` reads "Aikataulu" for a cleaner.

## Test 107

### File residence:
`tests/pages/calendar.test.ts`, lines 172-176

### Purpose:
Verify that the schedule of a cleaner holds only their own shifts (Req. 123).

### Assertion expectation:
The week of Aino holds one upcoming shift, of the four there are.

## Test 108

### File residence:
`tests/pages/calendar.test.ts`, lines 178-182

### Purpose:
Verify that the days of an absence are marked on the week of the absent cleaner (Req. 124).

### Assertion expectation:
Three headings of the week of Cecilia have the class `off`.

## Test 109

### File residence:
`tests/pages/calendar.test.ts`, lines 184-188

### Purpose:
Verify that the number of a day in a month leads to that day (Req. 141).

### Assertion expectation:
In the month, "01" links to `/day/2026/12/01`.

## Test 110

### File residence:
`tests/pages/calendar.test.ts`, lines 190-194

### Purpose:
Verify that a crowded day of a month shows the number of its shifts (Req. 142).

### Assertion expectation:
A day with five shifts reads "5 työvuoroa" and is the only one with a sum.

## Test 111

### File residence:
`tests/pages/calendar.test.ts`, lines 196-200

### Purpose:
Verify that a crowded day of a month shows the number of its unassigned shifts (Req. 143).

### Assertion expectation:
That day reads "4 avointa".

## Test 112

### File residence:
`tests/pages/calendar.test.ts`, lines 202-205

### Purpose:
Verify that the days outside the month are left empty (Req. 144).

### Assertion expectation:
December 2026 has four empty cells of the class `outside`.

## Test 113

### File residence:
`tests/pages/calendar.test.ts`, lines 207-210

### Purpose:
Verify that the schedule of a year has a part for each month (Req. 145, 146).

### Assertion expectation:
The year holds twelve tables of days.

## Test 114

### File residence:
`tests/pages/calendar.test.ts`, lines 212-215

### Purpose:
Verify that the schedule of a year shows every day of the year (Req. 147, 148).

### Assertion expectation:
The year 2026 holds 365 links to days.

## Test 115

### File residence:
`tests/pages/calendar.test.ts`, lines 217-222

### Purpose:
Verify that the name of a month in a year leads to that month (Req. 149).

### Assertion expectation:
"joulukuu" links to `/month/2026/12/01`.

## Test 116

### File residence:
`tests/pages/calendar.test.ts`, lines 224-229

### Purpose:
Verify that a month in a year shows the number of its shifts (Req. 150).

### Assertion expectation:
The sums of the months are "1 työvuoro" and "4 työvuoroa".

## Test 117

### File residence:
`tests/pages/calendar.test.ts`, lines 231-236

### Purpose:
Verify that a month in a year shows the number of its unassigned shifts (Req. 151).

### Assertion expectation:
The open sums of the months are "1 avointa" and "3 avointa".

## Test 118

### File residence:
`tests/pages/calendar.test.ts`, lines 238-242

### Purpose:
Verify that a day with a shift is marked in a year (Req. 152).

### Assertion expectation:
Four days of the year have the class `busy`.

## Test 119

### File residence:
`tests/pages/calendar.test.ts`, lines 244-248

### Purpose:
Verify that the columns of a month in a year are headed by short weekdays (Req. 155).

### Assertion expectation:
The first seven headings read "ma", "ti", "ke", "to", "pe", "la", "su".

## Test 120

### File residence:
`tests/pages/lists.test.ts`, lines 50-52

### Purpose:
Verify that the supervisor searches the overview of customers (Req. 52, 234).

### Assertion expectation:
A search for "Eino" leaves only Eino Koekoti.

## Test 121

### File residence:
`tests/pages/lists.test.ts`, lines 54-56

### Purpose:
Verify that the supervisor searches the list of cleaners (Req. 53).

### Assertion expectation:
A search for "Bertil" leaves only Bertil Provstädare.

## Test 122

### File residence:
`tests/pages/lists.test.ts`, lines 58-61

### Purpose:
Verify that the supervisor sorts the overview by a column heading (Req. 55).

### Assertion expectation:
The heading "Nimi" orders the customers Eino, Fanny, Greta.

## Test 123

### File residence:
`tests/pages/lists.test.ts`, lines 63-65

### Purpose:
Verify that the supervisor sorts the cleaners by a column heading (Req. 56).

### Assertion expectation:
The heading "Paikkakunnat" orders the cleaners Bertil, Aino, Cecilia.

## Test 124

### File residence:
`tests/pages/lists.test.ts`, lines 67-69

### Purpose:
Verify that the supervisor narrows the overview to one city (Req. 57).

### Assertion expectation:
The city "Espoo" leaves only Fanny Provhem.

## Test 125

### File residence:
`tests/pages/lists.test.ts`, lines 71-73

### Purpose:
Verify that the supervisor narrows the cleaners to one city (Req. 58).

### Assertion expectation:
The city "Espoo" leaves Aino and Bertil.

## Test 126

### File residence:
`tests/pages/lists.test.ts`, lines 75-78

### Purpose:
Verify that a list shows 50 rows at a time until another number is chosen.

### Assertion expectation:
With 60 more customers in the database, `/customers` shows 50 rows, the `pageSize` of `config/app.json`.

## Test 127

### File residence:
`tests/pages/lists.test.ts`, lines 80-83

### Purpose:
Verify that a list shows the number of rows chosen.

### Assertion expectation:
With 60 more customers in the database, `/customers?size=10` shows 10 rows.

## Test 128

### File residence:
`tests/pages/lists.test.ts`, lines 85-89

### Purpose:
Verify that the next page of a list shows the rows that follow those of the page before.

### Assertion expectation:
Page 2, 10 rows at a time, shows rows 11 to 20 of the list shown 100 at a time, in that order.

## Test 129

### File residence:
`tests/pages/lists.test.ts`, lines 91-96

### Purpose:
Verify that the link to the previous page leads back to the page before.

### Assertion expectation:
The link "← Edellinen sivu" of page 2 leads to the rows of page 1, 10 rows at a time.

## Test 130

### File residence:
`tests/pages/lists.test.ts`, lines 98-103

### Purpose:
Verify that the last page offers no next page.

### Assertion expectation:
On page 7, 10 rows at a time, the navigation `pager` holds one link, "← Edellinen sivu".

## Test 131

### File residence:
`tests/pages/lists.test.ts`, lines 105-109

### Purpose:
Verify that a page of a list tells its number and how many pages there are.

### Assertion expectation:
Page 2, 10 rows at a time, reads "Sivu 2 / 7" below the list.

## Test 132

### File residence:
`tests/pages/lists.test.ts`, lines 111-115

### Purpose:
Verify that a search looks through the whole list, not only the page shown.

### Assertion expectation:
A search for "Sivutettu 60", row 63 of the list, finds one row, that customer.

## Test 133

### File residence:
`tests/pages/lists.test.ts`, lines 117-120

### Purpose:
Verify that the list of cleaners is shown a page at a time, as the overview is.

### Assertion expectation:
With 60 more cleaners in the database, `/cleaners?size=10` shows 10 rows.

## Test 134

### File residence:
`tests/pages/lists.test.ts`, lines 122-126

### Purpose:
Verify that the user can choose to see 10, 50 or 100 rows at a time.

### Assertion expectation:
The menu `size` of `/customers` offers "10", "50" and "100", in that order.

## Test 135

### File residence:
`tests/pages/lists.test.ts`, lines 128-132

### Purpose:
Verify that a list keeps the number of rows chosen when it is sorted.

### Assertion expectation:
The heading "Nimi" of the list shown 10 rows at a time leads to a list of 10 rows.

## Test 136

### File residence:
`tests/pages/lists.test.ts`, lines 134-138

### Purpose:
Verify that the first page offers no previous page, and the page before the last offers the next.

### Assertion expectation:
With 63 customers, 50 rows at a time, the navigation `pager` of page 1 holds one link, "Seuraava sivu →".

## Test 137

### File residence:
`tests/pages/lists.test.ts`, lines 140-143

### Purpose:
Verify that a list that fits on one page shows no pager.

### Assertion expectation:
The overview of the three customers of the fixture holds no navigation `pager`.

## Test 138

### File residence:
`tests/pages/lists.test.ts`, lines 145-149

### Purpose:
Verify that the menu of rows per page shows the number chosen, so that a later search keeps it.

### Assertion expectation:
On `/customers?size=100` the one option `selected` of the menu `size` is "100".

## Test 139

### File residence:
`tests/pages/person.test.ts`, lines 13-16

### Purpose:
Verify that the heading of a cleaner page says cleaner (Req. 73, 220).

### Assertion expectation:
The heading reads "Siivooja: Aino Koesiivooja".

## Test 140

### File residence:
`tests/pages/person.test.ts`, lines 18-24

### Purpose:
Verify that a cleaner page shows the shifts of the cleaner in a week (Req. 74).

### Assertion expectation:
The page of Aino holds one upcoming shift.

## Test 141

### File residence:
`tests/pages/person.test.ts`, lines 26-31

### Purpose:
Verify that the supervisor saves a note about a cleaner (Req. 75, 298).

### Assertion expectation:
The saved note "Avain on naapurilla." stands on the page.

## Test 142

### File residence:
`tests/pages/person.test.ts`, lines 33-39

### Purpose:
Verify that the supervisor sets the cities a cleaner works in (Req. 76).

### Assertion expectation:
After the change the cities of the cleaner read "Kerava".

## Test 143

### File residence:
`tests/pages/person.test.ts`, lines 41-47

### Purpose:
Verify that a cleaner is not assigned in a city they do not work in (Req. 77).

### Assertion expectation:
Bertil, who works in Espoo, is not assigned to the shift in Vantaa.

## Test 144

### File residence:
`tests/pages/person.test.ts`, lines 49-57

### Purpose:
Verify that clicking a day of a month adds an absence of that day (Req. 78).

### Assertion expectation:
Pressing the day 07.12.2026 adds an absence from and to that day.

## Test 145

### File residence:
`tests/pages/person.test.ts`, lines 59-64

### Purpose:
Verify that the address of a shift on a cleaner page leads to the customer page (Req. 197).

### Assertion expectation:
The link of a shift on the cleaner page of Aino whose text starts the address of Eino leads to Eino.

## Test 146

### File residence:
`tests/pages/planner.test.ts`, lines 38-41

### Purpose:
Verify that the heading of a customer page says customer (Req. 59).

### Assertion expectation:
The heading reads "Asiakas: Eino Koekoti".

## Test 147

### File residence:
`tests/pages/planner.test.ts`, lines 43-46

### Purpose:
Verify that a customer page shows the days of a week (Req. 60).

### Assertion expectation:
The grid of the page has seven headings that link to days.

## Test 148

### File residence:
`tests/pages/planner.test.ts`, lines 48-51

### Purpose:
Verify that clicking a slot adds a shift of that hour (Req. 62).

### Assertion expectation:
Pressing the slot of 13:00 adds a shift "13:00–14:00".

## Test 149

### File residence:
`tests/pages/planner.test.ts`, lines 53-56

### Purpose:
Verify that a shift added by a slot needs one cleaner (Req. 64).

### Assertion expectation:
After pressing a slot the shifts of Fanny need "1" and "2" cleaners.

## Test 150

### File residence:
`tests/pages/planner.test.ts`, lines 58-62

### Purpose:
Verify that only assignable cleaners are offered for a shift (Req. 66).

### Assertion expectation:
The shift in Vantaa offers Aino only: Bertil works elsewhere, Cecilia is absent.

## Test 151

### File residence:
`tests/pages/planner.test.ts`, lines 64-68

### Purpose:
Verify that a customer page has a row for each recurring shift (Req. 67).

### Assertion expectation:
One weekly recurring shift gives one row.

## Test 152

### File residence:
`tests/pages/planner.test.ts`, lines 70-76

### Purpose:
Verify that the row of a recurring shift shows weekday time and end date (Req. 68, 181).

### Assertion expectation:
The row begins "tiistaisin 13:00–15:00 29.12.2026".

## Test 153

### File residence:
`tests/pages/planner.test.ts`, lines 78-83

### Purpose:
Verify that the supervisor changes a recurring shift (Req. 69).

### Assertion expectation:
After the change the row reads "10:00–12:00".

## Test 154

### File residence:
`tests/pages/planner.test.ts`, lines 85-90

### Purpose:
Verify that the supervisor removes a recurring shift (Req. 70).

### Assertion expectation:
After the removal no row is left.

## Test 155

### File residence:
`tests/pages/planner.test.ts`, lines 92-97

### Purpose:
Verify that the supervisor saves a note about a customer (Req. 71, 298).

### Assertion expectation:
The saved note "Avain on naapurilla." stands on the page.

## Test 156

### File residence:
`tests/pages/planner.test.ts`, lines 99-104

### Purpose:
Verify that the customer since of a new customer is the day it is added (Req. 72).

### Assertion expectation:
The row of the new customer holds "01.12.2026", not the date sent.

## Test 157

### File residence:
`tests/pages/planner.test.ts`, lines 106-110

### Purpose:
Verify that the error of a form stands below its fields and button (Req. 33).

### Assertion expectation:
In the refused form of a customer the alert comes after the end of the last form.

## Test 158

### File residence:
`tests/pages/planner.test.ts`, lines 112-115

### Purpose:
Verify that every popup has a button that closes it (Req. 81).

### Assertion expectation:
A customer page has as many `shut` buttons as it has popups.

## Test 159

### File residence:
`tests/pages/planner.test.ts`, lines 117-123

### Purpose:
Verify that a weekly recurring shift has its shifts made up to the horizon (Req. 185).

### Assertion expectation:
A recurrence from today has one shift in the week 7 weeks on and none in the week 9 weeks on.

## Test 160

### File residence:
`tests/pages/planner.test.ts`, lines 125-128

### Purpose:
Verify that the button that removes a customer stands on the page that changes the customer (Req. 189).

### Assertion expectation:
The only form of `/customers/1/edit` whose address ends in `remove` is `/customers/1/remove`.

## Test 161

### File residence:
`tests/pages/planner.test.ts`, lines 130-133

### Purpose:
Verify that a note is added and changed in a popup (Req. 299).

### Assertion expectation:
The `dialog` with the id `notes` on the customer page of Eino holds the one form sent to `/notes`.

## Test 162

### File residence:
`tests/pages/staff.test.ts`, lines 66-69

### Purpose:
Verify that a cleaner page shows cities phone email and username (Req. 193).

### Assertion expectation:
The `dd` cells of Bertil read "Espoo", "000 000 0002", "bertil@example.com" and "bertil".

## Test 163

### File residence:
`tests/pages/staff.test.ts`, lines 71-77

### Purpose:
Verify that a cleaner page lists only the absences that have not ended (Req. 194).

### Assertion expectation:
A week later the page of Cecilia lists no absence: hers ended on 05.12.2026.

## Test 164

### File residence:
`tests/pages/staff.test.ts`, lines 79-82

### Purpose:
Verify that the week of a cleaner page is browsed to another week (Req. 195).

### Assertion expectation:
On the page of Aino "Seuraava →" leads to "Viikko 50".

## Test 165

### File residence:
`tests/pages/staff.test.ts`, lines 84-87

### Purpose:
Verify that the days of an absence are marked in the week of a cleaner page (Req. 196).

### Assertion expectation:
Three headings of the week on the page of Cecilia have the class `off`.

## Test 166

### File residence:
`tests/pages/staff.test.ts`, lines 89-92

### Purpose:
Verify that no shift is marked unassigned on a cleaner page (Req. 198).

### Assertion expectation:
The page of Bertil holds one upcoming shift and no mark, though that shift lacks a cleaner.

## Test 167

### File residence:
`tests/pages/staff.test.ts`, lines 94-97

### Purpose:
Verify that the calendar is browsed to another month (Req. 199).

### Assertion expectation:
On the calendar of Aino "Seuraava →" leads to "tammikuu 2027".

## Test 168

### File residence:
`tests/pages/staff.test.ts`, lines 99-102

### Purpose:
Verify that the days of an absence are marked on the calendar (Req. 200).

### Assertion expectation:
Three cells of the calendar of Cecilia have the class `off`.

## Test 169

### File residence:
`tests/pages/staff.test.ts`, lines 104-108

### Purpose:
Verify that the day of an absence is not offered for a new absence (Req. 201).

### Assertion expectation:
The calendar of Cecilia has no form for 03.12.2026, the first day of her absence.

## Test 170

### File residence:
`tests/pages/staff.test.ts`, lines 110-113

### Purpose:
Verify that the calendar shows the month of an absence after it is added (Req. 202).

### Assertion expectation:
Adding an absence of 15.12.2026 leads to an address that ends `/month/2026/12/15`.

## Test 171

### File residence:
`tests/pages/staff.test.ts`, lines 115-119

### Purpose:
Verify that adding an absence frees the shifts of the cleaner on its days (Req. 205).

### Assertion expectation:
After an absence of Aino on 02.12.2026 neither upcoming shift of Eino has a cleaner.

## Test 172

### File residence:
`tests/pages/staff.test.ts`, lines 121-123

### Purpose:
Verify that an absence is not saved with a last day before its first (Req. 292).

### Assertion expectation:
An absence from 03.12.2026 to 02.12.2026 answers with the status 422.

## Test 173

### File residence:
`tests/pages/staff.test.ts`, lines 125-129

### Purpose:
Verify that the cities offered for a cleaner are the cities of the customers (Req. 206).

### Assertion expectation:
The tick boxes of the form of a new cleaner are "Espoo", "Helsinki" and "Vantaa".

## Test 174

### File residence:
`tests/pages/staff.test.ts`, lines 131-134

### Purpose:
Verify that a cleaner is not saved with a username that is taken (Req. 207).

### Assertion expectation:
A new cleaner with the username "aino" answers "Käyttäjätunnus on jo käytössä."

## Test 175

### File residence:
`tests/pages/staff.test.ts`, lines 136-141

### Purpose:
Verify that a cleaner added by the supervisor signs in (Req. 208).

### Assertion expectation:
The sign-in of the added cleaner "daniel" leads to `/`.

## Test 176

### File residence:
`tests/pages/staff.test.ts`, lines 143-150

### Purpose:
Verify that an empty password keeps the password of a cleaner (Req. 209).

### Assertion expectation:
After a change of Aino with an empty password, the new username and the old password lead to `/`.

## Test 177

### File residence:
`tests/pages/staff.test.ts`, lines 152-156

### Purpose:
Verify that removing a cleaner frees the shifts of the cleaner (Req. 214).

### Assertion expectation:
After removing Aino neither upcoming shift of Eino has a cleaner.

## Test 178

### File residence:
`tests/pages/staff.test.ts`, lines 158-164

### Purpose:
Verify that removing a cleaner removes the account of the cleaner (Req. 215).

### Assertion expectation:
After removing Aino her sign-in answers with the status 422.

## Test 179

### File residence:
`tests/pages/staff.test.ts`, lines 166-168

### Purpose:
Verify that the cleaners page is shown after removing a cleaner (Req. 216).

### Assertion expectation:
Removing Aino leads to `/cleaners`.

## Test 180

### File residence:
`tests/pages/staff.test.ts`, lines 170-172

### Purpose:
Verify that the page of a new cleaner is shown after adding the cleaner (Req. 217).

### Assertion expectation:
Adding a cleaner leads to `/cleaners/` and a number.

## Test 181

### File residence:
`tests/pages/staff.test.ts`, lines 174-179

### Purpose:
Verify that the row of a cleaner shows cities phone email and username (Req. 218, 219).

### Assertion expectation:
A row of `/cleaners` reads "Bertil Provstädare Espoo 000 000 0002 bertil@example.com bertil".

## Test 182

### File residence:
`tests/pages/staff.test.ts`, lines 181-185

### Purpose:
Verify that the cleaners are listed by name until a heading is chosen (Req. 221).

### Assertion expectation:
`/cleaners` lists Aino, Bertil, Cecilia, in that order.

## Test 183

### File residence:
`tests/pages/staff.test.ts`, lines 187-190

### Purpose:
Verify that the overview row shows the address of the customer (Req. 222).

### Assertion expectation:
The row of Eino Koekoti holds "Koekatu 1, 00100 Helsinki".

## Test 184

### File residence:
`tests/pages/staff.test.ts`, lines 192-195

### Purpose:
Verify that the overview row shows the day of the next shift with its weekday (Req. 223).

### Assertion expectation:
The row of Eino Koekoti holds "keskiviikko 02.12.2026".

## Test 185

### File residence:
`tests/pages/staff.test.ts`, lines 197-200

### Purpose:
Verify that a customer without an upcoming shift says so in the overview (Req. 224).

### Assertion expectation:
The row of the new customer Uusi Koeasiakas holds "Ei tulevia työvuoroja".

## Test 186

### File residence:
`tests/pages/staff.test.ts`, lines 202-205

### Purpose:
Verify that a customer without an upcoming shift has the status unassigned (Req. 225).

### Assertion expectation:
The row of the new customer Uusi Koeasiakas ends with "Avoin".

## Test 187

### File residence:
`tests/pages/staff.test.ts`, lines 207-210

### Purpose:
Verify that the overview is ordered by the next shift within one status (Req. 226).

### Assertion expectation:
The overview lists Fanny, Greta, Eino: the two unassigned by time, then the assigned.

## Test 188

### File residence:
`tests/pages/staff.test.ts`, lines 212-216

### Purpose:
Verify that choosing the sorted heading turns the order (Req. 228).

### Assertion expectation:
Sorted by name ascending, the heading "Nimi" links to `order=descending`.

## Test 189

### File residence:
`tests/pages/staff.test.ts`, lines 218-222

### Purpose:
Verify that the sorted heading shows the direction of the sort (Req. 229).

### Assertion expectation:
Sorted by name ascending, one heading has `aria-sort="ascending"`.

## Test 190

### File residence:
`tests/pages/staff.test.ts`, lines 224-227

### Purpose:
Verify that a list keeps its search when it is sorted (Req. 230).

### Assertion expectation:
After a search for "Eino Koekoti" the heading "Nimi" links to that same search.

## Test 191

### File residence:
`tests/pages/staff.test.ts`, lines 229-232

### Purpose:
Verify that a list keeps its sort when it is searched (Req. 231).

### Assertion expectation:
Sorted by name, the search form holds the field `sort` with the value `name`.

## Test 192

### File residence:
`tests/pages/staff.test.ts`, lines 234-238

### Purpose:
Verify that a search of several words keeps the rows that hold every word (Req. 232).

### Assertion expectation:
A search for "Espoo Fanny" leaves only Fanny Provhem.

## Test 193

### File residence:
`tests/pages/staff.test.ts`, lines 240-243

### Purpose:
Verify that a search does not tell capital letters from small (Req. 233).

### Assertion expectation:
A search for "EINO KOEKOTI" leaves only Eino Koekoti.

## Test 194

### File residence:
`tests/pages/staff.test.ts`, lines 245-249

### Purpose:
Verify that the search of the cleaners looks in the phone (Req. 235).

### Assertion expectation:
A search for "000 000 0002" leaves only Bertil Provstädare.

## Test 195

### File residence:
`tests/pages/staff.test.ts`, lines 251-253

### Purpose:
Verify that a list with no row left says that nothing was found (Req. 236).

### Assertion expectation:
A search for "xyzzy" answers "Ei hakutuloksia."

## Test 196

### File residence:
`tests/pages/staff.test.ts`, lines 255-258

### Purpose:
Verify that the choice of location offers all and every city of its list (Req. 237, 238).

### Assertion expectation:
The choice of the overview offers "", "Espoo", "Helsinki" and "Vantaa", in that order.

## Test 197

### File residence:
`tests/pages/staff.test.ts`, lines 260-266

### Purpose:
Verify that a row without a value comes last in both directions (Req. 242).

### Assertion expectation:
Sorted by next shift, ascending and descending, the last row is the new customer "Uusi".

## Test 198

### File residence:
`tests/pages/staff.test.ts`, lines 268-273

### Purpose:
Verify that the list of own shifts holds only upcoming shifts (Req. 244).

### Assertion expectation:
A week later the list of Aino holds no row: her shift of 02.12.2026 has ended.

## Test 199

### File residence:
`tests/pages/staff.test.ts`, lines 275-279

### Purpose:
Verify that the row of own shifts shows day time customer and address (Req. 245, 320).

### Assertion expectation:
The one row of Aino reads "keskiviikko 02.12.2026 09:00–11:00 Eino Koekoti Koekatu 1, 00100 Helsinki".

## Test 200

### File residence:
`tests/pages/staff.test.ts`, lines 281-289

### Purpose:
Verify that the list of own shifts is ordered by time (Req. 246).

### Assertion expectation:
With the shift of Greta assigned to Aino too, her rows are of Eino, then of Greta.

## Test 201

### File residence:
`tests/pages/staff.test.ts`, lines 291-296

### Purpose:
Verify that the calendar has a link back to the cleaner page (Req. 203).

### Assertion expectation:
The link "Takaisin siivoojan sivulle" of the calendar of Aino leads to the cleaner page of Aino.

## Test 202

### File residence:
`tests/pages/staff.test.ts`, lines 298-301

### Purpose:
Verify that the calendar says how an absence is added (Req. 204).

### Assertion expectation:
The calendar of Aino holds the text `absence.hint`.

## Test 203

### File residence:
`tests/pages/staff.test.ts`, lines 303-306

### Purpose:
Verify that the button that removes a cleaner stands on the page that changes the cleaner (Req. 213).

### Assertion expectation:
The only form of the page that changes Aino whose address ends in `remove` removes Aino.

## Test 204

### File residence:
`tests/pages/tending.test.ts`, lines 48-52

### Purpose:
Verify that a customer page shows address contact and customer since (Req. 156).

### Assertion expectation:
The `dd` cells of Eino read "Koekatu 1, 00100 Helsinki", "eino@example.com" and "01.03.2021".

## Test 205

### File residence:
`tests/pages/tending.test.ts`, lines 54-57

### Purpose:
Verify that the week of a customer page is browsed to another week (Req. 157).

### Assertion expectation:
On the page of Eino "Seuraava →" leads to "Viikko 50".

## Test 206

### File residence:
`tests/pages/tending.test.ts`, lines 59-62

### Purpose:
Verify that a customer page shows the week of a shift after it is added (Req. 158).

### Assertion expectation:
Adding a shift of 15.12.2026 to Greta leads to an address that ends `/week/2026/12/15`.

## Test 207

### File residence:
`tests/pages/tending.test.ts`, lines 64-67

### Purpose:
Verify that a customer page marks the unassigned shifts (Req. 159).

### Assertion expectation:
The page of Greta holds one mark, "Avoin".

## Test 208

### File residence:
`tests/pages/tending.test.ts`, lines 69-72

### Purpose:
Verify that an ended shift on a customer page has no button that opens a popup (Req. 161).

### Assertion expectation:
The one `ended` shift on the page of Eino holds no `commandfor`.

## Test 209

### File residence:
`tests/pages/tending.test.ts`, lines 74-78

### Purpose:
Verify that a customer page shows a legend that names each kind (Req. 162).

### Assertion expectation:
The first two items of the legend have the classes `recurring` and `oneoff`.

## Test 210

### File residence:
`tests/pages/tending.test.ts`, lines 80-83

### Purpose:
Verify that an unassigned upcoming shift has a button that assigns (Req. 163).

### Assertion expectation:
The page of Greta, with one unassigned shift, holds one button of the class `assign`.

## Test 211

### File residence:
`tests/pages/tending.test.ts`, lines 85-88

### Purpose:
Verify that a customer page says how a shift is added (Req. 168).

### Assertion expectation:
The page holds "Lisää työvuoro napsauttamalla aikataulun ruutua tai vetämällä ruutujen yli."

## Test 212

### File residence:
`tests/pages/tending.test.ts`, lines 90-93

### Purpose:
Verify that a customer page says when there are no regular cleaners (Req. 172).

### Assertion expectation:
The page of Eino holds "Ei vakiosiivoojia."

## Test 213

### File residence:
`tests/pages/tending.test.ts`, lines 95-100

### Purpose:
Verify that the supervisor adds a regular cleaner to a customer (Req. 171, 173).

### Assertion expectation:
After adding Aino to Greta the list `regulars` holds "Aino Koesiivooja" only.

## Test 214

### File residence:
`tests/pages/tending.test.ts`, lines 102-107

### Purpose:
Verify that the supervisor removes a regular cleaner from a customer (Req. 174).

### Assertion expectation:
After removing Aino from Greta the page holds "Ei vakiosiivoojia."

## Test 215

### File residence:
`tests/pages/tending.test.ts`, lines 109-113

### Purpose:
Verify that only cleaners of the city are offered as regular cleaners (Req. 175).

### Assertion expectation:
Greta in Vantaa is offered Aino and Cecilia, not Bertil, who works in Espoo only.

## Test 216

### File residence:
`tests/pages/tending.test.ts`, lines 115-120

### Purpose:
Verify that a new one-off shift is assigned the regular cleaners (Req. 177).

### Assertion expectation:
With Aino a regular cleaner of Greta, a shift added for 06.12.2026 is assigned to Aino.

## Test 217

### File residence:
`tests/pages/tending.test.ts`, lines 122-127

### Purpose:
Verify that a shift made by a recurring shift is assigned the regular cleaners (Req. 178).

### Assertion expectation:
With Cecilia a regular cleaner of Eino, the one shift of week 50 is assigned to Cecilia only.

## Test 218

### File residence:
`tests/pages/tending.test.ts`, lines 129-135

### Purpose:
Verify that a new shift is assigned no more regular cleaners than it needs (Req. 179).

### Assertion expectation:
With Aino and Cecilia regular cleaners of Greta, a shift that needs one is assigned to Aino only.

## Test 219

### File residence:
`tests/pages/tending.test.ts`, lines 137-140

### Purpose:
Verify that a customer page says when there are no recurring shifts (Req. 182).

### Assertion expectation:
The page of Eino holds "Ei toistuvia työvuoroja."

## Test 220

### File residence:
`tests/pages/tending.test.ts`, lines 142-145

### Purpose:
Verify that the popup of a one-off shift has a tick box for weekly (Req. 183).

### Assertion expectation:
The page of Greta, with one shift, holds one field of the name `repeat`.

## Test 221

### File residence:
`tests/pages/tending.test.ts`, lines 147-151

### Purpose:
Verify that changing a recurring shift changes its shifts that have not begun (Req. 186).

### Assertion expectation:
After the change the first upcoming shift of week 50 reads "10:00–12:00".

## Test 222

### File residence:
`tests/pages/tending.test.ts`, lines 153-157

### Purpose:
Verify that an earlier last day removes the later shifts of a recurring shift (Req. 187).

### Assertion expectation:
With the last day 08.12.2026 the week of 15.12.2026 holds no recurring shift.

## Test 223

### File residence:
`tests/pages/tending.test.ts`, lines 159-163

### Purpose:
Verify that removing a recurring shift removes the shifts it made (Req. 188).

### Assertion expectation:
After the removal week 50 holds no recurring shift.

## Test 224

### File residence:
`tests/pages/tending.test.ts`, lines 165-170

### Purpose:
Verify that removing a customer removes the shifts of the customer (Req. 190).

### Assertion expectation:
After removing Eino `/week` holds two shifts, of the five there were.

## Test 225

### File residence:
`tests/pages/tending.test.ts`, lines 172-174

### Purpose:
Verify that the customers page is shown after removing a customer (Req. 191).

### Assertion expectation:
Removing Eino leads to `/customers`.

## Test 226

### File residence:
`tests/pages/tending.test.ts`, lines 176-180

### Purpose:
Verify that the page of a new customer is shown after adding it (Req. 192).

### Assertion expectation:
Adding a customer leads to `/customers/` and a number.

## Test 227

### File residence:
`tests/pages/tending.test.ts`, lines 182-185

### Purpose:
Verify that the popup of a shift shows each assigned cleaner in a seat (Req. 275).

### Assertion expectation:
The page of Eino holds one `holder`, "Aino Koesiivooja".

## Test 228

### File residence:
`tests/pages/tending.test.ts`, lines 187-190

### Purpose:
Verify that the popup of a shift shows a vacant seat for each cleaner it lacks (Req. 276).

### Assertion expectation:
The page of Greta, whose shift needs one cleaner and has none, holds one `vacant` form.

## Test 229

### File residence:
`tests/pages/tending.test.ts`, lines 192-195

### Purpose:
Verify that the popup of a shift says when no cleaner is free (Req. 277).

### Assertion expectation:
The page of Fanny holds "Ei vapaita siivoojia."

## Test 230

### File residence:
`tests/pages/tending.test.ts`, lines 197-200

### Purpose:
Verify that the button that removes a shift stands in its popup (Req. 287).

### Assertion expectation:
The one shift popup of Greta holds a form whose address ends `/remove`.

## Test 231

### File residence:
`tests/pages/tending.test.ts`, lines 202-205

### Purpose:
Verify that a shift is not saved with an end before its start (Req. 289).

### Assertion expectation:
Changing the shift of Greta to 12:00–11:00 answers with the status 422.

## Test 232

### File residence:
`tests/pages/tending.test.ts`, lines 207-211

### Purpose:
Verify that a recurring shift is not saved with an end before its start (Req. 290).

### Assertion expectation:
Changing a recurring shift to 12:00–11:00 answers with the status 422.

## Test 233

### File residence:
`tests/pages/tending.test.ts`, lines 213-216

### Purpose:
Verify that a shift is not saved as needing no cleaner (Req. 291).

### Assertion expectation:
Changing the shift of Greta to need 0 cleaners answers with the status 422.

## Test 234

### File residence:
`tests/pages/tending.test.ts`, lines 218-222

### Purpose:
Verify that a customer is not saved without its details (Req. 293).

### Assertion expectation:
An empty form of a new customer answers with the status 422.

## Test 235

### File residence:
`tests/pages/tending.test.ts`, lines 224-228

### Purpose:
Verify that a refused form keeps what was typed (Req. 294).

### Assertion expectation:
A form of a new customer sent with a name only holds `value="Uusi Koeasiakas"`.

## Test 236

### File residence:
`tests/pages/tending.test.ts`, lines 230-235

### Purpose:
Verify that a refused assignment says why (Req. 295).

### Assertion expectation:
Assigning Aino to the shift of Fanny answers "Siivoojalla on jo päällekkäinen työvuoro."

## Test 237

### File residence:
`tests/pages/tending.test.ts`, lines 237-243

### Purpose:
Verify that a refused assignment offers a link back to the customer page (Req. 296).

### Assertion expectation:
The refusal links "Takaisin asiakkaaseen" to the page of Fanny.

## Test 238

### File residence:
`tests/pages/tending.test.ts`, lines 245-251

### Purpose:
Verify that changing the time of a shift frees the cleaners it blocks (Req. 297).

### Assertion expectation:
Moved to 02.12.2026 09:00–10:00, where Aino has a shift, the shift of Greta has no cleaner.

## Test 239

### File residence:
`tests/pages/tending.test.ts`, lines 253-258

### Purpose:
Verify that a regular cleaner on a customer page leads to the cleaner page (Req. 176).

### Assertion expectation:
The link "Aino Siivooja" in the list `regulars` of Greta leads to the cleaner page of Aino.

## Test 240

### File residence:
`tests/pages/tending.test.ts`, lines 260-264

### Purpose:
Verify that the question before removing is answered with a yes and a no button (Req. 303).

### Assertion expectation:
The first two buttons of the `dialog` of the class `sure` read "Kyllä" and "Ei".

## Test 241

### File residence:
`tests/browser/pointer.test.ts`, lines 56-60

### Purpose:
Verify that a search narrows its list while the supervisor types (Req. 54).

### Assertion expectation:
Typing "Eino" in the search of `/customers` leaves one row in the overview.

## Test 242

### File residence:
`tests/browser/pointer.test.ts`, lines 62-66

### Purpose:
Verify that the choice of location narrows its list without a new page (Req. 239).

### Assertion expectation:
Choosing "Helsinki" on `/customers` leaves one row in the overview.

## Test 243

### File residence:
`tests/browser/pointer.test.ts`, lines 68-74

### Purpose:
Verify that choosing how many rows to show changes the list while the page stays.

### Assertion expectation:
Choosing "10" in the menu `size` of `/customers` leaves 10 rows in the list.

## Test 244

### File residence:
`tests/browser/pointer.test.ts`, lines 76-80

### Purpose:
Verify that the address of the page follows a search (Req. 240).

### Assertion expectation:
After typing "Eino" the address of the page has `search=Eino`.

## Test 245

### File residence:
`tests/browser/pointer.test.ts`, lines 82-88

### Purpose:
Verify that one-off and recurring shifts have different colours (Req. 61).

### Assertion expectation:
The background colours of a `recurring` and a `oneoff` shift on the page of Eino differ.

## Test 246

### File residence:
`tests/browser/pointer.test.ts`, lines 90-96

### Purpose:
Verify that dragging over slots adds a shift from the first to the last (Req. 63).

### Assertion expectation:
A drag from the slot of 12:00 to that of 14:00 on 05.12.2026 adds a shift "12:00–15:00".

## Test 247

### File residence:
`tests/browser/pointer.test.ts`, lines 98-102

### Purpose:
Verify that the button of a shift opens a popup for changing it (Req. 65).

### Assertion expectation:
A click on the pencil of the shift of Greta shows one form of the shift in an open popup.

## Test 248

### File residence:
`tests/browser/pointer.test.ts`, lines 104-110

### Purpose:
Verify that dragging over days adds an absence from the first to the last (Req. 79).

### Assertion expectation:
A drag from 07.12.2026 to 08.12.2026 adds an absence of Aino that begins "07.12.2026 08.12.2026".

## Test 249

### File residence:
`tests/browser/pointer.test.ts`, lines 112-116

### Purpose:
Verify that nothing is removed before the supervisor confirms it (Req. 80).

### Assertion expectation:
A click on "Poista" of the absence of Cecilia opens one question, `dialog.sure`.

## Test 250

### File residence:
`tests/browser/pointer.test.ts`, lines 118-121

### Purpose:
Verify that the button that closes a popup stands at its top right (Req. 81).

### Assertion expectation:
The `shut` button of the open notes popup lies within 16 px of its top and of its right edge.

## Test 251

### File residence:
`tests/browser/pointer.test.ts`, lines 123-126

### Purpose:
Verify that a page behind an open popup does not react (Req. 82).

### Assertion expectation:
With the notes popup open, the element at a link of the side panel is the `dialog`.

## Test 252

### File residence:
`tests/browser/pointer.test.ts`, lines 128-132

### Purpose:
Verify that a popup closes when the user presses Escape (Req. 301).

### Assertion expectation:
After Escape no popup is open.

## Test 253

### File residence:
`tests/browser/pointer.test.ts`, lines 134-138

### Purpose:
Verify that a popup closes when the user clicks beside it (Req. 302).

### Assertion expectation:
After a click at a link of the side panel no popup is open.

## Test 254

### File residence:
`tests/browser/pointer.test.ts`, lines 140-144

### Purpose:
Verify that the cancel button closes a popup (Req. 300).

### Assertion expectation:
After a click on "Peruuta" of the notes popup no popup is open.

## Test 255

### File residence:
`tests/browser/pointer.test.ts`, lines 146-149

### Purpose:
Verify that a grid whose shifts do not fit the window is folded (Req. 125).

### Assertion expectation:
In a window of 1000 × 500 the grid of `/week` has the class `folded`.

## Test 256

### File residence:
`tests/browser/pointer.test.ts`, lines 151-154

### Purpose:
Verify that the row of the present hour is unfolded when the page opens (Req. 130).

### Assertion expectation:
In a window of 1000 × 500 the one unfolded row of `/week` is 08:00.

## Test 257

### File residence:
`tests/browser/pointer.test.ts`, lines 156-160

### Purpose:
Verify that clicking a row of a folded grid unfolds only that row (Req. 127, 129).

### Assertion expectation:
A click on the third row, 09:00, leaves 09:00 the only unfolded row.

## Test 258

### File residence:
`tests/browser/pointer.test.ts`, lines 162-166

### Purpose:
Verify that clicking the unfolded row folds it again (Req. 128).

### Assertion expectation:
A click on the unfolded row of 08:00 leaves no row unfolded.

## Test 259

### File residence:
`tests/browser/pointer.test.ts`, lines 168-172

### Purpose:
Verify that a grid shows every shift while expand all is ticked (Req. 135).

### Assertion expectation:
With "Laajenna kaikki" ticked the grid of `/week` shows all five shifts.

## Test 260

### File residence:
`tests/browser/pointer.test.ts`, lines 174-178

### Purpose:
Verify that a lone shift is drawn as a block over its hours (Req. 137).

### Assertion expectation:
In a window of 1440 × 900 the first `alone` shift of `/week` is higher than a row of the grid.

## Test 261

### File residence:
`tests/browser/pointer.test.ts`, lines 180-184

### Purpose:
Verify that the button that assigns opens the list of free cleaners (Req. 164).

### Assertion expectation:
A click on the button that assigns shows one list of a vacant seat in the open popup.

## Test 262

### File residence:
`tests/browser/pointer.test.ts`, lines 186-190

### Purpose:
Verify that the list of a chooser is narrowed while the supervisor types (Req. 279).

### Assertion expectation:
Typing "Cecilia" in the chooser of regular cleaners leaves the one option "Cecilia Testcleaner".

## Test 263

### File residence:
`tests/browser/pointer.test.ts`, lines 192-198

### Purpose:
Verify that picking a cleaner in a vacant seat assigns the cleaner at once (Req. 283).

### Assertion expectation:
A click on Aino in the list of the vacant seat leaves the shift of Greta assigned to Aino.

## Test 264

### File residence:
`tests/browser/pointer.test.ts`, lines 200-203

### Purpose:
Verify that swapping a cleaner asks first and names both cleaners (Req. 285, 286).

### Assertion expectation:
The open question of the swap names "Aino Koesiivooja" and "Cecilia Testcleaner".

## Test 265

### File residence:
`tests/browser/pointer.test.ts`, lines 205-211

### Purpose:
Verify that the button fills in a generated password with a letter of every kind (Req. 210, 211).

### Assertion expectation:
With every random number 0, the value filled in holds a letter of each of the four sets.

## Test 266

### File residence:
`tests/browser/pointer.test.ts`, lines 213-217

### Purpose:
Verify that a generated password is shown as readable text (Req. 212).

### Assertion expectation:
After a click on "Luo" the field of the password has the type `text`.

## Test 267

### File residence:
`tests/browser/pointer.test.ts`, lines 219-224

### Purpose:
Verify that a stepper raises the number of cleaners a shift needs (Req. 288).

### Assertion expectation:
A click on the plus of the stepper turns the 1 of the shift of Greta into 2.

## Test 268

### File residence:
`tests/browser/pointer.test.ts`, lines 226-232

### Purpose:
Verify that the last day of a new recurring shift shows only while weekly is ticked (Req. 184).

### Assertion expectation:
The field of the last day is `hidden` before the tick box is ticked and `visible` after.

## Test 269

### File residence:
`tests/browser/pointer.test.ts`, lines 234-238

### Purpose:
Verify that clicking the block of an assigned shift opens its popup (Req. 166).

### Assertion expectation:
A click on the time of the assigned shift of Eino shows one open popup of a shift.

## Test 270

### File residence:
`tests/browser/pointer.test.ts`, lines 240-246

### Purpose:
Verify that answering no leaves the popup of the shift open (Req. 304).

### Assertion expectation:
After "Ei" one popup of a shift is open and no question is.

## Test 271

### File residence:
`tests/browser/pointer.test.ts`, lines 248-252

### Purpose:
Prevent the tick box of expand all from lying under the heading below it, where a click missed it.

### Assertion expectation:
After a click on the tick box of "Laajenna kaikki" on the customer page, the box is ticked.

## Test 272

### File residence:
`tests/browser/window.test.ts`, lines 58-64

### Purpose:
Verify that the menu of the top bar closes on a click outside it (Req. 39).

### Assertion expectation:
One menu is open after a click on it, and none after a click on the heading.

## Test 273

### File residence:
`tests/browser/window.test.ts`, lines 66-69

### Purpose:
Verify that the top bar stays in view when the content is scrolled (Req. 40).

### Assertion expectation:
In a window of 1000 × 500, with every scrolling part at its bottom, the top of `header` is 0.

## Test 274

### File residence:
`tests/browser/window.test.ts`, lines 71-74

### Purpose:
Verify that the sign-in form is centred across the window (Req. 83).

### Assertion expectation:
The middle of the sign-in form lies within 1 px of the middle of the window, across.

## Test 275

### File residence:
`tests/browser/window.test.ts`, lines 76-79

### Purpose:
Verify that the name of the program stands in the middle of the top bar (Req. 85).

### Assertion expectation:
On `/customers` the middle of the name lies within 1 px of the middle of the top bar.

## Test 276

### File residence:
`tests/browser/window.test.ts`, lines 81-84

### Purpose:
Verify that the period shown is named in the middle (Req. 86).

### Assertion expectation:
On `/week` the middle of the period lies within 1 px of the middle of the line `browse`.

## Test 277

### File residence:
`tests/browser/window.test.ts`, lines 86-89

### Purpose:
Verify that every text is set in Nunito Sans Bold (Req. 87).

### Assertion expectation:
No shown element with text on the page of Eino lacks the font "Nunito Sans" at the weight 700.

## Test 278

### File residence:
`tests/browser/window.test.ts`, lines 91-94

### Purpose:
Verify that the font of the texts is loaded (Req. 87).

### Assertion expectation:
On the sign-in page the font `700 16px "Nunito Sans"` is loaded.

## Test 279

### File residence:
`tests/browser/window.test.ts`, lines 96-98

### Purpose:
Verify that the dark theme is white on dark blue (Req. 88).

### Assertion expectation:
With the dark theme the `body` is `rgb(255, 255, 255)` on `rgb(26, 29, 56)`.

## Test 280

### File residence:
`tests/browser/window.test.ts`, lines 100-102

### Purpose:
Verify that the light theme is dark blue on white (Req. 264).

### Assertion expectation:
With the light theme the `body` is `rgb(26, 29, 56)` on `rgb(255, 255, 255)`.

## Test 281

### File residence:
`tests/browser/window.test.ts`, lines 104-109

### Purpose:
Verify that the automatic theme follows the setting of the system (Req. 263).

### Assertion expectation:
With a system that prefers dark the `body` is `rgb(255, 255, 255)` on `rgb(26, 29, 56)`.

## Test 282

### File residence:
`tests/browser/window.test.ts`, lines 111-114

### Purpose:
Verify that a scrollbar is shown wherever a part scrolls (Req. 89).

### Assertion expectation:
In a window of 1000 × 500 every scrolling part of the page of Eino has a scrollbar 2 px or wider.

## Test 283

### File residence:
`tests/browser/window.test.ts`, lines 116-120

### Purpose:
Verify that the save button is blue beside a cancel button (Req. 90).

### Assertion expectation:
In the notes popup the strongest channel of the background of "Tallenna" is blue.

## Test 284

### File residence:
`tests/browser/window.test.ts`, lines 122-125

### Purpose:
Verify that the recurring shifts stand at the left of the week in a wide window (Req. 91).

### Assertion expectation:
In a window of 1920 × 1000 the recurring shifts end where the week begins, or before.

## Test 285

### File residence:
`tests/browser/window.test.ts`, lines 127-130

### Purpose:
Verify that the regular cleaners stand at the right of the week in a wide window (Req. 180).

### Assertion expectation:
In a window of 1920 × 1000 the week ends where the regular cleaners begin, or before.

## Test 286

### File residence:
`tests/browser/window.test.ts`, lines 132-135

### Purpose:
Verify that the absences stand at the right of the week in a wide window (Req. 92).

### Assertion expectation:
In a window of 1920 × 1000 the week of Aino ends where the absences begin, or before.

## Test 287

### File residence:
`tests/browser/window.test.ts`, lines 137-140

### Purpose:
Verify that the navigation stands in a side panel at the left (Req. 247).

### Assertion expectation:
On `/customers` the side panel ends where `main` begins, or before.

## Test 288

### File residence:
`tests/browser/window.test.ts`, lines 142-145

### Purpose:
Verify that the side panel is a row under the top bar in a narrow window (Req. 248).

### Assertion expectation:
In a window of 800 × 700 the side panel begins where the top bar ends, or below.

## Test 289

### File residence:
`tests/browser/window.test.ts`, lines 147-151

### Purpose:
Verify that the side panel stays in view when the content is scrolled (Req. 271).

### Assertion expectation:
With every scrolling part at its bottom, the top of the side panel is where it was.

## Test 290

### File residence:
`tests/browser/window.test.ts`, lines 153-157

### Purpose:
Verify that the open menu of the top bar lies over the content (Req. 270).

### Assertion expectation:
On `/week` the open menu is the top element at its lower edge, below the top of the grid head.

## Test 291

### File residence:
`tests/browser/window.test.ts`, lines 159-164

### Purpose:
Verify that opening one menu of the top bar closes the other (Req. 269).

### Assertion expectation:
After a click on each of the two menus one menu is open.

## Test 292

### File residence:
`tests/browser/window.test.ts`, lines 166-169

### Purpose:
Verify that the clock goes on without the page being loaded anew (Req. 258).

### Assertion expectation:
The seconds of the clock change within 10 seconds on the sign-in page.

## Test 293

### File residence:
`tests/browser/window.test.ts`, lines 171-174

### Purpose:
Verify that the clock stands to the right of the name of the program (Req. 257).

### Assertion expectation:
The name of the program ends where the clock begins, or before.

## Test 294

### File residence:
`tests/browser/window.test.ts`, lines 176-179

### Purpose:
Verify that the sign-in form stands above the middle of the height (Req. 311).

### Assertion expectation:
The middle of the sign-in form lies above the middle of the height of the window.

## Test 295

### File residence:
`tests/browser/window.test.ts`, lines 181-184

### Purpose:
Verify that the tabs stand in the middle of the line of the heading (Req. 274).

### Assertion expectation:
On `/week` the middle of the tabs lies within 1 px of the middle of the line `head`.

## Test 296

### File residence:
`tests/browser/window.test.ts`, lines 186-189

### Purpose:
Verify that a day in a year shows the number of its shifts in a wide window (Req. 154).

### Assertion expectation:
In a window of 1440 × 900 four days of `/year` show a sum, one for each day with a shift.

## Test 297

### File residence:
`tests/browser/window.test.ts`, lines 191-194

### Purpose:
Verify that the hourglass turns when a page is left (Req. 315).

### Assertion expectation:
After `beforeunload` the `wait` is shown as `grid` and the hourglass has the animation `turn`.

## Test 298

### File residence:
`tests/browser/window.test.ts`, lines 196-199

### Purpose:
Verify that no hourglass shows on a page that has loaded (Req. 315).

### Assertion expectation:
The loaded sign-in page shows no `wait`.

## Test 299

### File residence:
`tests/browser/window.test.ts`, lines 201-204

### Purpose:
Verify that the hourglass does not keep the user from clicking (Req. 318).

### Assertion expectation:
The `wait` has `pointer-events: none`.

## Test 300

### File residence:
`tests/browser/window.test.ts`, lines 206-210

### Purpose:
Verify that the headings of a list stay in view when the list is scrolled (Req. 243).

### Assertion expectation:
With every part scrolled to its end in a low window, a heading of `overview` is topmost at its middle.

## Test 301

### File residence:
`tests/browser/window.test.ts`, lines 212-216

### Purpose:
Verify that the status in the overview has one colour for assigned and another for unassigned (Req. 227).

### Assertion expectation:
The cells `staffed` and `open` of the overview differ in background or colour of text.

## Test 302

### File residence:
`tests/browser/window.test.ts`, lines 218-221

### Purpose:
Verify that the item of the navigation of the page shown has a frame (Req. 253).

### Assertion expectation:
On `/customers` the item of the side panel marked `aria-current` has a solid outline.

## Test 303

### File residence:
`tests/browser/window.test.ts`, lines 223-226

### Purpose:
Verify that the unfolded row has a frame (Req. 131).

### Assertion expectation:
In a folded grid the first cell of the unfolded row has a `box-shadow`.

## Test 304

### File residence:
`tests/browser/window.test.ts`, lines 228-232

### Purpose:
Verify that a popup is laid over a darkened page (Req. 306).

### Assertion expectation:
The open popup of the notes is modal, and its `::backdrop` has a colour that is not clear.

## Test 305

### File residence:
`tests/browser/window.test.ts`, lines 234-237

### Purpose:
Verify that the guest signs in through the form without a password.

### Assertion expectation:
With "testguest" typed and the password left empty, a click on "Kirjaudu" leads to the heading "Aikataulu".

## Test 306

### File residence:
`tests/browser/window.test.ts`, lines 239-242

### Purpose:
Prevent the text of a failed sign-in from being hidden below the form (Req. 307).

### Assertion expectation:
After a sign-in with a wrong password, the text of the error is the topmost thing at the middle of its box.

## Test 307

### File residence:
`tests/accessibility/markup.test.ts`, lines 60-62

### Purpose:
Verify that every page has a title (WCAG 2.4.2).

### Assertion expectation:
No page reached by links, signed out or in, has a `title` that is empty.

## Test 308

### File residence:
`tests/accessibility/markup.test.ts`, lines 64-67

### Purpose:
Verify that every page states its language in code (WCAG 3.1.1).

### Assertion expectation:
The `lang` of `html` is `fi`, `sv` or `en` on every page reached by links.

## Test 309

### File residence:
`tests/accessibility/markup.test.ts`, lines 69-71

### Purpose:
Verify that the content of a page can be reached past the repeated blocks (WCAG 2.4.1).

### Assertion expectation:
Every page reached by links has exactly one `main` element.

## Test 310

### File residence:
`tests/accessibility/markup.test.ts`, lines 73-76

### Purpose:
Verify that every page has one main heading in its markup (WCAG 1.3.1).

### Assertion expectation:
Every page reached by links has exactly one `h1`.

## Test 311

### File residence:
`tests/accessibility/markup.test.ts`, lines 78-80

### Purpose:
Verify that the headings of a page form an outline without gaps (WCAG 1.3.1).

### Assertion expectation:
On no page reached by links does a heading lie more than one level below the one before it.

## Test 312

### File residence:
`tests/accessibility/markup.test.ts`, lines 82-84

### Purpose:
Verify that focus follows the order of the page (WCAG 2.4.3).

### Assertion expectation:
No page reached by links holds a `tabindex` above 0.

## Test 313

### File residence:
`tests/accessibility/markup.test.ts`, lines 86-88

### Purpose:
Verify that what a label or a button refers to by `id` is one element (WCAG 1.3.1).

### Assertion expectation:
No page reached by links has two elements with the same `id`.

## Test 314

### File residence:
`tests/accessibility/markup.test.ts`, lines 90-92

### Purpose:
Verify that the heading cells of a table are tied to their rows or columns (WCAG 1.3.1).

### Assertion expectation:
Every `th` of every page reached by links has a `scope`.

## Test 315

### File residence:
`tests/accessibility/markup.test.ts`, lines 94-98

### Purpose:
Verify that the name of each language is marked with its language (WCAG 3.1.2).

### Assertion expectation:
The buttons of the languages on the sign-in page carry `lang` `fi`, `sv` and `en`, as their values.

## Test 316

### File residence:
`tests/accessibility/markup.test.ts`, lines 100-104

### Purpose:
Verify that the sign-in fields can be filled in by the browser or a password manager (WCAG 1.3.5, 3.3.8).

### Assertion expectation:
The sign-in fields have `autocomplete` `username` and `current-password`, and no other field has one.

## Test 317

### File residence:
`tests/accessibility/markup.test.ts`, lines 106-109

### Purpose:
Verify that no page is locked to portrait or landscape (WCAG 1.3.4).

### Assertion expectation:
No `.css` file of `public/` holds the word `orientation`.

## Test 318

### File residence:
`tests/accessibility/markup.test.ts`, lines 111-113

### Purpose:
Verify that the time limit of a session is over 20 hours (WCAG 2.2.1).

### Assertion expectation:
`sessionSeconds` of `config/app.json` is 72000 or more.

## Test 319

### File residence:
`tests/accessibility/markup.test.ts`, lines 115-117

### Purpose:
Verify that a keyboard user can skip the repeated blocks (WCAG 2.4.1; Req. 326).

### Assertion expectation:
On every page reached by links, `body` starts with a link of the class `skip` to `#main`, the `id` of `main`.

## Test 320

### File residence:
`tests/accessibility/markup.test.ts`, lines 119-122

### Purpose:
Verify that each navigation of a page can be told from the others by its name (WCAG 1.3.1; Req. 348).

### Assertion expectation:
On no page reached by links do two `nav` elements have the same `aria-label`.

## Test 321

### File residence:
`tests/accessibility/markup.test.ts`, lines 124-129

### Purpose:
Verify that the title of a page says whose page it is (WCAG 2.4.2; Req. 324).

### Assertion expectation:
The `title` of `/customers/1` differs from the `title` of `/customers/2`.

## Test 322

### File residence:
`tests/accessibility/markup.test.ts`, lines 131-136

### Purpose:
Verify that today is told to a screen reader and not by a fill alone (WCAG 1.3.1; Req. 351).

### Assertion expectation:
Each of `/day`, `/week`, `/month` and `/year` holds an `aria-current="date"`.

## Test 323

### File residence:
`tests/accessibility/markup.test.ts`, lines 138-142

### Purpose:
Verify that a day with shifts is told in words and not by a fill alone (WCAG 1.4.1; Req. 352).

### Assertion expectation:
On `/year` every cell of the class `busy` holds text of the class `unseen`, and there is such a cell.

## Test 324

### File residence:
`tests/accessibility/markup.test.ts`, lines 144-147

### Purpose:
Verify that a shortened weekday is read out as its whole name (WCAG 1.3.1; Req. 354).

### Assertion expectation:
On `/year` every `abbr` is hidden from the accessibility tree and followed by text of the class `unseen`.

## Test 325

### File residence:
`tests/accessibility/markup.test.ts`, lines 149-153

### Purpose:
Verify that the state and the kind of a shift are told in words and not by a colour alone (WCAG 1.4.1; Req. 349, 350).

### Assertion expectation:
On `/customers/1` every element of the class `chip` starts with text of the class `unseen`.

## Test 326

### File residence:
`tests/accessibility/markup.test.ts`, lines 155-159

### Purpose:
Verify that an absence is told in words and not by a fill alone (WCAG 1.4.1; Req. 355).

### Assertion expectation:
With an absence today, the heading of that day on `/cleaners/1` has the class `off` and text of the class `unseen`.

## Test 327

### File residence:
`tests/accessibility/markup.test.ts`, lines 161-163

### Purpose:
Verify that a form says how its required fields are marked (WCAG 3.3.2; Req. 332).

### Assertion expectation:
Every page reached by links with an `input` that is `required` holds an element of the class `must`.

## Test 328

### File residence:
`tests/accessibility/markup.test.ts`, lines 165-168

### Purpose:
Verify that the field that was wrong is identified (WCAG 3.3.1; Req. 333).

### Assertion expectation:
The form of a new customer sent with a blank name comes back with `aria-invalid="true"` on the field `name`.

## Test 329

### File residence:
`tests/accessibility/markup.test.ts`, lines 170-174

### Purpose:
Verify that a wrong field is described by a text that says what it needs (WCAG 3.3.3; Req. 335).

### Assertion expectation:
In that form the `aria-describedby` of the field `name` is the `id` of an element of the page.

## Test 330

### File residence:
`tests/accessibility/markup.test.ts`, lines 176-181

### Purpose:
Verify that an error of the times of a shift is described in words (WCAG 3.3.1; Req. 338).

### Assertion expectation:
A shift sent with its end before its start comes back with the alert "Päättymisajan on oltava alkamisajan jälkeen."

## Test 331

### File residence:
`tests/accessibility/markup.test.ts`, lines 183-187

### Purpose:
Verify that the wrong field of a cleaner is identified (WCAG 3.3.1; Req. 334).

### Assertion expectation:
The form of a new cleaner sent with a blank name comes back with `aria-invalid="true"` on the field `name` and no other.

## Test 332

### File residence:
`tests/accessibility/drawn.test.ts`, lines 104-106

### Purpose:
Verify that every image and icon that is exposed has a text alternative (WCAG 1.1.1).

### Assertion expectation:
On 17 pages no part with the role `image` in the accessibility tree of Chrome has an empty name.

## Test 333

### File residence:
`tests/accessibility/drawn.test.ts`, lines 108-110

### Purpose:
Verify that every link has a text that says where it leads (WCAG 2.4.4).

### Assertion expectation:
On 17 pages no part with the role `link` in the accessibility tree of Chrome has an empty name.

## Test 334

### File residence:
`tests/accessibility/drawn.test.ts`, lines 112-114

### Purpose:
Verify that every button has a name (WCAG 4.1.2).

### Assertion expectation:
On 17 pages no button and no `summary` in the accessibility tree of Chrome has an empty name.

## Test 335

### File residence:
`tests/accessibility/drawn.test.ts`, lines 116-118

### Purpose:
Verify that every field of a page has a label (WCAG 3.3.2).

### Assertion expectation:
On 17 pages no text field, search field, list, tick box or number field has an empty name.

## Test 336

### File residence:
`tests/accessibility/drawn.test.ts`, lines 120-123

### Purpose:
Verify that every field of a popup has a label (WCAG 3.3.2).

### Assertion expectation:
With the popup of a shift open on `/customers/1`, no field in the accessibility tree has an empty name.

## Test 337

### File residence:
`tests/accessibility/drawn.test.ts`, lines 125-127

### Purpose:
Verify that every popup has a name (WCAG 4.1.2; Req. 345).

### Assertion expectation:
With every `dialog` of a page shown, none has an empty name in the accessibility tree, on 17 pages.

## Test 338

### File residence:
`tests/accessibility/drawn.test.ts`, lines 129-131

### Purpose:
Verify that the text of the light theme has enough contrast (WCAG 1.4.3).

### Assertion expectation:
No text of the light theme has a contrast under 4.5:1, or 3:1 when large, on 17 pages.

## Test 339

### File residence:
`tests/accessibility/drawn.test.ts`, lines 133-135

### Purpose:
Verify that the text of the dark theme has enough contrast (WCAG 1.4.3).

### Assertion expectation:
In the dark theme no text on 17 pages has a contrast under 4.5:1, or under 3:1 when large.

## Test 340

### File residence:
`tests/accessibility/drawn.test.ts`, lines 137-139

### Purpose:
Verify that the edge of a field can be told from the page (WCAG 1.4.11).

### Assertion expectation:
In the light theme every field on 17 pages has a border or a fill with a contrast of 3:1 to the page.

## Test 341

### File residence:
`tests/accessibility/drawn.test.ts`, lines 141-143

### Purpose:
Verify that every target for a pointer is large enough or stands apart (WCAG 2.5.8).

### Assertion expectation:
No target under 24 by 24 px has another target within its circle of 24 px, on 17 pages.

## Test 342

### File residence:
`tests/accessibility/drawn.test.ts`, lines 145-147

### Purpose:
Verify that whatever has keyboard focus shows it (WCAG 2.4.7).

### Assertion expectation:
On 17 pages every control changes its outline, shadow, fill or border when it takes focus by keyboard.

## Test 343

### File residence:
`tests/accessibility/drawn.test.ts`, lines 149-151

### Purpose:
Verify that what has keyboard focus is not wholly hidden by other content (WCAG 2.4.11).

### Assertion expectation:
On 17 pages no focused control has its middle and its four corners under content with a fill.

## Test 344

### File residence:
`tests/accessibility/drawn.test.ts`, lines 153-155

### Purpose:
Verify that what a click does can be done with the keyboard (WCAG 2.1.1).

### Assertion expectation:
In a window of 1000 by 500 px nothing with the pointer of a hand lacks a control that takes focus.

## Test 345

### File residence:
`tests/accessibility/drawn.test.ts`, lines 157-159

### Purpose:
Verify that the name of a control holds its visible label (WCAG 2.5.3).

### Assertion expectation:
On 17 pages every control with an `aria-label` and a visible text of words has that text in the label.

## Test 346

### File residence:
`tests/accessibility/drawn.test.ts`, lines 161-165

### Purpose:
Verify that a button that unfolds a row tells its state (WCAG 4.1.2).

### Assertion expectation:
On `/week` in a low window every button of the class `count` has `aria-expanded`.

## Test 347

### File residence:
`tests/accessibility/drawn.test.ts`, lines 167-169

### Purpose:
Verify that a page needs no scrolling sideways at a width of 320 px (WCAG 1.4.10).

### Assertion expectation:
At 320 by 256 px nothing outside a table or a popup reaches past the right edge of the window.

## Test 348

### File residence:
`tests/accessibility/drawn.test.ts`, lines 171-173

### Purpose:
Verify that nothing is lost when the text is twice as large (WCAG 1.4.4).

### Assertion expectation:
At 640 by 512 px, as 1280 by 1024 at 200%, no text is clipped and nothing reaches past the right edge.

## Test 349

### File residence:
`tests/accessibility/drawn.test.ts`, lines 175-177

### Purpose:
Verify that nothing is lost with wider spacing of text (WCAG 1.4.12).

### Assertion expectation:
With expand all ticked, the spacing of WCAG 1.4.12 cuts no text that was whole before, on 17 pages.

## Test 350

### File residence:
`tests/accessibility/drawn.test.ts`, lines 179-181

### Purpose:
Verify that every target is large enough or stands apart in a narrow window too (WCAG 2.5.8).

### Assertion expectation:
At 320 by 256 px no target under 24 by 24 px has another target within its circle of 24 px, on 17 pages.

## Test 351

### File residence:
`tests/accessibility/drawn.test.ts`, lines 183-188

### Purpose:
Verify that the content is not squeezed out by the top bar and the side panel at 400% (WCAG 1.4.10; Req. 361).

### Assertion expectation:
At 320 by 256 px `main` of `/customers` is at least 200 px high.

## Test 352

### File residence:
`tests/accessibility/drawn.test.ts`, lines 190-196

### Purpose:
Verify that the menus of theme and language are named by what they choose (WCAG 2.4.6; Req. 346).

### Assertion expectation:
The names of the two menus in the accessibility tree hold "Teema" and "Kieli", in that order.

## Test 353

### File residence:
`tests/accessibility/drawn.test.ts`, lines 198-204

### Purpose:
Verify that the result of a search is announced without moving focus (WCAG 4.1.3; Req. 360).

### Assertion expectation:
After a word of one customer is typed into the search of `/customers`, the status element reads "Rivejä: 1".

## Test 354

### File residence:
`tests/accessibility/drawn.test.ts`, lines 206-211

### Purpose:
Verify that the user is warned before a session ends (WCAG 2.2.1; Req. 322).

### Assertion expectation:
With a session that ends in 61 seconds, the popup `#ending` opens on `/customers` within 3 seconds.

## Test 355

### File residence:
`tests/accessibility/drawn.test.ts`, lines 213-216

### Purpose:
Verify that a chooser tells whether its list is open (WCAG 4.1.2; Req. 358).

### Assertion expectation:
After the button that assigns is clicked, one search field of the open popup has `aria-expanded="true"`.

## Test 356

### File residence:
`tests/accessibility/drawn.test.ts`, lines 218-222

### Purpose:
Verify that what opened on focus can be dismissed by itself (WCAG 1.4.13; Req. 328).

### Assertion expectation:
With the list of a chooser open, after Escape the popup of the shift is still open.

## Test 357

### File residence:
`tests/accessibility/drawn.test.ts`, lines 224-233

### Purpose:
Verify that a drag can be given up before it ends (WCAG 2.5.2; Req. 329).

### Assertion expectation:
After a drag over slots with Escape pressed before the button is let go, the page has as many shifts as before.

## Test 358

### File residence:
`tests/accessibility/drawn.test.ts`, lines 235-239

### Purpose:
Verify that an unassigned shift is told by more than its colour (WCAG 1.4.1).

### Assertion expectation:
On `/week` as the supervisor the `outline-style` of the first block of the class `open` is `dashed`.

## Test 359

### File residence:
`tests/accessibility/drawn.test.ts`, lines 241-243

### Purpose:
Verify that the fills of unassigned and of ended stand out from the page in the dark theme (WCAG 1.4.11).

### Assertion expectation:
In the dark theme no fill of unassigned or of ended on any page has a contrast under 3 with the page.

## Test 360

### File residence:
`tests/accessibility/drawn.test.ts`, lines 245-247

### Purpose:
Verify that every table has a name that a screen reader reads (WCAG 1.3.1).

### Assertion expectation:
On every page reached by links no part with the role `table` or `grid` has an empty name.

## Test 361

### File residence:
`tests/accessibility/drawn.test.ts`, lines 249-251

### Purpose:
Verify that the name of a field is its label without the star (WCAG 2.4.6).

### Assertion expectation:
On every page, with its popups shown, no field has a name that holds `*`.

## Test 362

### File residence:
`tests/accessibility/drawn.test.ts`, lines 253-255

### Purpose:
Verify that the name of a field does not take in the button beside it (WCAG 2.4.6).

### Assertion expectation:
On every page, with its popups shown, no field has a name that holds the name of a button of the page.

## Test 363

### File residence:
`tests/accessibility/drawn.test.ts`, lines 257-262

### Purpose:
Verify that the header of a week says that it is a week (WCAG 1.3.1).

### Assertion expectation:
On `/month` the name of every row header starts with "Viikko".

## Test 364

### File residence:
`tests/accessibility/drawn.test.ts`, lines 264-267

### Purpose:
Verify that a control that shows no words tells what it is to a pointer that rests on it (WCAG 1.1.1).

### Assertion expectation:
On every page, popups shown, wide and 640 px wide, no link, button or `summary` lacks both words and a `title`.

## Test 365

### File residence:
`tests/accessibility/drawn.test.ts`, lines 269-274

### Purpose:
Verify that a screen reader that follows the pointer says what the icon beside a menu stands for (WCAG 1.1.1).

### Assertion expectation:
On `/month` the parts with the role of an image are named "Teema" and "Kieli", in that order.

## Test 366

### File residence:
`tests/accessibility/drawn.test.ts`, lines 276-278

### Purpose:
Verify that Tab reaches the item of a navigation that marks the page or the period shown.

### Assertion expectation:
On every page no shown item of a `nav` marked `aria-current`, but the period title, is out of the order of Tab.

## Test 367

### File residence:
`tests/rules.test.ts`, lines 64-69

### Purpose:
Enforce that the code has no comments (Rule 10).

### Assertion expectation:
No `.ts` file of `src/`, `tests/` or `.github/scripts/` has a comment, nor a `.sql`, `.html` or `.css` file its mark.

## Test 368

### File residence:
`tests/rules.test.ts`, lines 71-74

### Purpose:
Enforce that no function exceeds 60 lines of code (Rule 11).

### Assertion expectation:
No function in a `.ts` file of `src/`, `tests/` or `.github/scripts/` spans over 60 lines; the failure names the file.

## Test 369

### File residence:
`tests/rules.test.ts`, lines 76-78

### Purpose:
Enforce that no text, SQL or HTML stands in the code (Rule 31).

### Assertion expectation:
No string of a `.ts` file holds two words or a letter outside ASCII, but a statement the driver tags in `harness.ts`.

## Test 370

### File residence:
`tests/rules.test.ts`, lines 156-158

### Purpose:
Enforce that every table has a primary key (Rule 33).

### Assertion expectation:
The catalog of a database made by the migrations lists no table without a primary key.

## Test 371

### File residence:
`tests/rules.test.ts`, lines 160-162

### Purpose:
Enforce that every foreign key column is the first column of an index (Rule 35).

### Assertion expectation:
The catalog lists no foreign key whose column is not the first column of an index.

## Test 372

### File residence:
`tests/rules.test.ts`, lines 164-166

### Purpose:
Enforce that a column has the type made for its value (Rule 37).

### Assertion expectation:
No column has a type outside the list; no key is other than `bigint`, no date or time is text.

## Test 373

### File residence:
`tests/rules.test.ts`, lines 168-172

### Purpose:
Enforce that a migration is applied once, in order (Rule 38).

### Assertion expectation:
After the program is started a second time, the table `migration` lists each file of `sql/migrations/` once.

## Test 374

### File residence:
`tests/rules.test.ts`, lines 174-176

### Purpose:
Enforce that no query uses a form that Rule 40 forbids (Rule 40).

### Assertion expectation:
No file of `sql/queries/` holds `SELECT *`, `.*`, `NOT IN`, `= NULL` or `OFFSET`; the failure names the file.

## Test 375

### File residence:
`tests/rules.test.ts`, lines 178-180

### Purpose:
Enforce that every wait on the database has a limit (Rule 44).

### Assertion expectation:
In a connection of the program none of the three timeouts of PostgreSQL is 0.

## Test 376

### File residence:
`tests/rules.test.ts`, lines 182-185

### Purpose:
Enforce that every dependency is pinned to one exact version (Rule 48).

### Assertion expectation:
Every version in `package.json` is three numbers and nothing else.

## Test 377

### File residence:
`tests/rules.test.ts`, lines 187-189

### Purpose:
Enforce that the code does not silence the compiler (Rule 50).

### Assertion expectation:
No `.ts` file of `src/`, `tests/` or `.github/scripts/` holds `any`, a `!` assertion or an `as` other than `as const`.

## Test 378

### File residence:
`tests/rules.test.ts`, lines 191-193

### Purpose:
Enforce that every promise is awaited, returned or handled (Rule 52).

### Assertion expectation:
No statement leaves a promise unawaited and unhandled, and no async function is given where nothing waits.

## Test 379

### File residence:
`tests/rules.test.ts`, lines 195-197

### Purpose:
Enforce that only an `Error` is thrown (Rule 53).

### Assertion expectation:
Every `throw` in a `.ts` file of `src/`, `tests/` or `.github/scripts/` throws a `new` object; the failure names it.

## Test 380

### File residence:
`tests/rules.test.ts`, lines 199-201

### Purpose:
Enforce that no `catch` is empty (Rule 53).

### Assertion expectation:
No `catch` in a `.ts` file of `src/`, `tests/` or `.github/scripts/` has an empty block; the failure names the file.
