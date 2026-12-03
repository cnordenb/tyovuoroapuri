# Requirements
0. Työvuoroapuri will be fully localised to three languages: Finnish (primary), Swedish, English.
1. The supervisor will be able to see a schedule on the landing page when signed in.
2. The overview of customers will be sorted by whether a cleaner has been assigned.
3. The overview will be a list of customers with one customer per row.
4. A customer entry in the overview list will include time of shift, customer since (date), status (assigned/unassigned).
5. The supervisor will be able to click a customer entry to open its page.
6. On a customer page, the supervisor will be able to assign or reassign a cleaner to the shift of the customer.
7. A user will sign in with a username and a password.
8. A signed-out visitor will be shown only the sign-in page.
9. A cleaner will see a list of the shifts assigned to them.
10. A cleaner will not be able to open supervisor pages.
11. A customer page will list the upcoming shifts of the customer.
12. The supervisor will be able to add a one-off shift to a customer.
13. The supervisor will be able to add a weekly recurring shift to a customer.
14. The supervisor will be able to change a shift.
15. The supervisor will be able to remove a shift.
16. A shift will state how many cleaners it needs.
17. A shift will count as assigned only when it has the number of cleaners it needs.
18. The time of shift in the overview will be that of the customer's next upcoming shift.
19. The status in the overview will be that of the customer's next upcoming shift.
20. A cleaner will not be assignable to a shift that overlaps another shift of theirs.
21. A cleaner will not be assignable to a shift during an absence of theirs.
22. The supervisor will be able to add an absence of a cleaner as a range of dates.
23. The supervisor will be able to remove an absence.
24. The supervisor will be able to add a customer.
25. The supervisor will be able to change a customer.
26. The supervisor will be able to remove a customer.
27. The supervisor will be able to add a cleaner.
28. The supervisor will be able to change a cleaner.
29. The supervisor will be able to remove a cleaner.
30. Every page will offer a choice between Finnish, Swedish and English.
31. The chosen language will be remembered for the user's account.
32. The address /tyovuoroapuri will redirect to /työvuoroapuri.
33. An error of a form will be shown below the fields and the button of the form.
34. The language will be chosen from one dropdown menu.
35. The menu of languages will show each language as its flag and its own name.
36. Every page will offer a choice between an automatic, a dark and a light theme.
37. The top bar of every page will show the current date and time.
38. The navigation will mark the page the user is on.
39. A menu of the top bar will close when the user clicks outside it.
40. The top bar will stay in view when the content of a page is scrolled, except in a window no wider and no higher than 40rem.
41. A date will be written DD.MM.YYYY in every language.
42. The user will be able to view the schedule by day, by week or by month.
43. The user will be able to browse the schedule to earlier and later days, weeks and months.
44. The schedule of a day will have a row for each hour and a column for each city.
45. The schedule of a week will have a row for each hour and a column for each day.
46. The schedule of a month will have a row for each week and a column for each day.
47. A schedule with time of day slots will always show 08:00 to 18:00.
48. A shift on the schedule will show the address of its customer.
49. A shift on the schedule will show the city of its customer.
50. The schedule will mark the shifts that are ongoing.
51. The overview of customers will be on a page of its own.
52. The supervisor will be able to search the overview of customers.
53. The supervisor will be able to search the list of cleaners.
54. A search will narrow its list while the supervisor types.
55. The supervisor will be able to sort the overview of customers by a column heading.
56. The supervisor will be able to sort the list of cleaners by a column heading.
57. The supervisor will be able to narrow the overview of customers to one city.
58. The supervisor will be able to narrow the list of cleaners to one city.
59. The heading of a customer page will say that the page is of a customer.
60. A customer page will show the shifts of the customer as the schedule of a week.
61. A one-off shift and a weekly recurring shift will have different colours on a customer page.
62. Clicking a slot on a customer page will add a one-off shift of that hour.
63. Dragging over slots of one day on a customer page will add a one-off shift from the first slot to the last.
64. A shift added by a slot will need one cleaner.
65. A shift on a customer page will have a button that opens a popup for changing the shift.
66. Only cleaners who are assignable to a shift will be offered for it.
67. A customer page will list the weekly recurring shifts of the customer with one row for each.
68. A row of a weekly recurring shift will include weekday, time and end date (if any).
69. The supervisor will be able to change a weekly recurring shift.
70. The supervisor will be able to remove a weekly recurring shift.
71. The supervisor will be able to save a note about a customer.
72. The customer since of a new customer will be the day the customer is added.
73. The heading of a cleaner page will say that the page is of a cleaner.
74. A cleaner page will show the shifts of the cleaner as the schedule of a week.
75. The supervisor will be able to save a note about a cleaner.
76. The supervisor will be able to set the cities a cleaner works in.
77. A cleaner will not be assignable to a shift of a customer in a city the cleaner does not work in.
78. Clicking a day of a month will add an absence of that day.
79. Dragging over days of a month will add an absence from the first day to the last.
80. Nothing will be removed before the supervisor confirms it.
81. Every popup will have a button at its top right that closes it.
82. The page behind an open popup will not react to the user.
83. The sign-in form will be centred across the window.
84. A closed menu of the top bar will show only an icon or a flag.
85. The name of the program will stand in the middle of the top bar.
86. The period shown will be named in the middle above the schedule.
87. Every text will be set in Nunito Sans Bold.
88. The dark theme will be white on #1A1D38.
89. A scrollbar will be shown wherever a part of a page scrolls.
90. The "Save" button will be blue where it stands beside a "Cancel" button.
91. The weekly recurring shifts will stand at the left of the week on a customer page in a window of 110rem or wider.
92. The absences will stand at the right of the week on a cleaner page in a window of 110rem or wider.

## Schedule: periods, tabs and browsing

93. The user will be able to view the schedule by year.
94. The user will be able to browse the schedule to earlier and later years.
95. The user will be able to browse from another period back to the present one.
96. The choice of the present period will be marked while the present period is shown.
97. The tab of the period shown will be marked.
98. A tab will lead to the period that holds the date shown, when the user has browsed to a date.
99. A day shown by the schedule will be named by its weekday and its date.
100. A week shown by the schedule will be named by its week number.
101. A month shown by the schedule will be named by its name and its year.
102. A year shown by the schedule will be named by its number.
103. A week number will be counted as ISO 8601 counts it.

## Schedule: grids of hours

104. A shift on a schedule with time of day slots will stand in the row of the hour it begins in.
105. A schedule with time of day slots will show an hour outside 08:00 to 18:00 when a shift lies in that hour.
106. A shift on the schedule will show its start time and its end time.
107. The schedule will mark the shifts that have ended.
108. The schedule will mark the unassigned shifts for the supervisor.
109. No shift will be marked unassigned on the schedule of a cleaner.
110. An ended shift that is unassigned will keep the colour of unassigned.
111. The schedule will show a legend that names its marks.
112. A shift in a grid will state in its tooltip whether it has ended, is ongoing or has not begun.
113. The schedule will mark the present day.
114. A schedule with time of day slots will mark the row of the present hour.
115. A column of the schedule of a week will be headed by its weekday and its date.
116. The heading of a day in the schedule of a week will lead to the schedule of that day.
117. The columns of the schedule of a day will stand in the alphabetical order of their cities.
118. A shift whose address names no city will stand in a last column of its own on the schedule of a day.
119. The schedule of a day without shifts will say that the period has no shifts.
120. A shift on the schedule will not show its cleaners.
121. The address of a shift on the schedule will lead to the customer page for the supervisor.
122. A cleaner will see a schedule on the landing page when signed in.
123. The schedule of a cleaner will hold only the shifts assigned to that cleaner.
124. The days of an absence will be marked on the schedule of a week of the absent cleaner.

## Schedule: folding

125. A grid of hours whose shifts do not fit the window will be folded.
126. A cell of a folded grid that holds an unassigned shift will have the colour of unassigned.
127. Clicking a row of a folded grid will unfold that row.
128. Clicking the unfolded row will fold it again.
129. Only one row of a folded grid will be unfolded at a time.
130. A folded grid that shows the present hour will have the row of that hour unfolded when the page opens.
131. The unfolded row will have a frame.
132. The rows above the unfolded row will keep their height.
133. The shifts of an unfolded row that do not fit their cell will scroll inside it.
134. A grid of hours will have the tick box "expand all" under it.
135. A grid of hours will show every shift while "expand all" is ticked.
136. "Expand all" will not be ticked when a page opens.
137. A shift that shares no hour with another shift of its column will be drawn as a block in a grid that fits the window.
138. A grid of hours will be fitted or folded anew when the window changes size.

## Schedule: month and year

139. A row of the schedule of a month will show its week number.
140. A week number in the schedule of a month will lead to the schedule of that week.
141. The number of a day in the schedule of a month will lead to the schedule of that day.
142. A day of the schedule of a month with more than three shifts will show the number of its shifts in place of the shifts.
143. A day of the schedule of a month with more than three shifts will show the number of its unassigned shifts.
144. The days outside the month will be left empty in the schedule of a month.
145. The schedule of a year will have a part for each month.
146. A month in the schedule of a year will have a row for each week and a column for each day of the week.
147. The schedule of a year will show every day of the year.
148. A day in the schedule of a year will lead to the schedule of that day.
149. The name of a month in the schedule of a year will lead to the schedule of that month.
150. A month in the schedule of a year will show the number of its shifts.
151. A month in the schedule of a year will show the number of its unassigned shifts for the supervisor.
152. A day with a shift will be marked in the schedule of a year.
153. A day with an unassigned shift will have the colour of unassigned in the schedule of a year.
154. A day in the schedule of a year will show the number of its shifts in a window of 90rem or wider.
155. The columns of a month in the schedule of a year will be headed by the short names of the weekdays.

## Customer page

156. A customer page will show the address, the contact and the customer since of the customer.
157. The supervisor will be able to browse the week of a customer page to earlier and later weeks.
158. A customer page will show the week of a shift after that shift is added, changed, removed or assigned.
159. A customer page will mark the unassigned shifts.
160. A shift on a customer page will show the cleaners assigned to it.
161. An ended shift on a customer page will have no button that opens a popup.
162. A customer page will show a legend that names the colour of each kind.
163. An unassigned upcoming shift on a customer page will have a button that assigns.
164. The button that assigns will open the popup of the shift with the list of free cleaners of the first vacant seat open.
165. The button that opens the popup of a shift will show a pencil.
166. Clicking anywhere on the block of an assigned shift on a customer page will open the popup of the shift.
167. A block too low for its content will hide how many cleaners it needs before it hides its cleaners.
168. A customer page will say how a shift is added.
169. A slot under the pointer will show a plus sign.
170. The slots dragged over will be marked while the supervisor drags.
171. A customer page will list the regular cleaners of the customer.
172. A customer page will say when the customer has no regular cleaners.
173. The supervisor will be able to add a regular cleaner to a customer.
174. The supervisor will be able to remove a regular cleaner from a customer.
175. Only cleaners who work in the city of a customer will be offered as regular cleaners of that customer.
176. A regular cleaner on a customer page will lead to the cleaner page.
177. A new one-off shift will be assigned the regular cleaners of its customer who are not blocked.
178. A shift made by a weekly recurring shift will be assigned the regular cleaners of its customer who are not blocked.
179. A new shift will be assigned no more regular cleaners than it needs.
180. The regular cleaners will stand at the right of the week on a customer page in a window of 110rem or wider.
181. The list of weekly recurring shifts will name the weekday in the plural.
182. A customer page will say when the customer has no weekly recurring shifts.
183. The popup of a one-off shift will have a tick box that makes the shift weekly recurring.
184. The last day of a new weekly recurring shift will be shown only while the tick box is ticked.
185. A weekly recurring shift will have its shifts made up to the horizon.
186. Changing a weekly recurring shift will change every shift of it that has not begun.
187. A weekly recurring shift given an earlier last day will lose its shifts after that day.
188. Removing a weekly recurring shift will remove the shifts it made.
189. The button that removes a customer will stand on the page that changes the customer.
190. Removing a customer will remove the shifts of the customer.
191. The supervisor will be shown the customers page after removing a customer.
192. The supervisor will be shown the page of a new customer after adding it.

## Cleaner page

193. A cleaner page will show the cities, the phone, the email and the username of the cleaner.
194. A cleaner page will list the absences of the cleaner that have not ended.
195. The supervisor will be able to browse the week of a cleaner page to earlier and later weeks.
196. The days of an absence will be marked in the week of a cleaner page.
197. The address of a shift on a cleaner page will lead to the customer page.
198. No shift will be marked unassigned on a cleaner page.
199. The supervisor will be able to browse the calendar to earlier and later months.
200. The days of an absence will be marked on the calendar.
201. A day of an absence will not be offered for a new absence on the calendar.
202. The calendar will show the month of an absence after the absence is added.
203. The calendar will have a link back to the cleaner page.
204. The calendar will say how an absence is added.
205. Adding an absence will remove the assignments of the cleaner on the days of the absence.
206. The cities offered for a cleaner will be the cities of the customers.
207. A cleaner will not be saved with a username that another account has.
208. A cleaner added by the supervisor will be able to sign in with the username and the password given in the form.
209. Leaving the password empty when changing a cleaner will keep the password of the cleaner.
210. The form of a cleaner will have a button that fills in a generated password.
211. A generated password will hold a small letter, a capital letter, a digit and a sign.
212. A generated password will be shown as readable text in its field.
213. The button that removes a cleaner will stand on the page that changes the cleaner.
214. Removing a cleaner will remove the assignments of the cleaner.
215. Removing a cleaner will remove the account of the cleaner.
216. The supervisor will be shown the cleaners page after removing a cleaner.
217. The supervisor will be shown the page of a new cleaner after adding the cleaner.

## Lists

218. The cleaners page will list the cleaners with one cleaner per row.
219. A row of the list of cleaners will include the cities, the phone, the email and the username of the cleaner.
220. The supervisor will be able to click a cleaner entry to open its page.
221. The list of cleaners will be ordered by name until a heading is chosen.
222. A customer entry in the overview will include the address of the customer.
223. A customer entry in the overview will show the day of the customer's next upcoming shift with its weekday.
224. A customer without an upcoming shift will say so in the overview.
225. A customer without an upcoming shift will have the status unassigned in the overview.
226. Within one status, the overview will be ordered by the time of the next upcoming shift.
227. The status in the overview will have one colour for assigned and another for unassigned.
228. Choosing the heading a list is sorted by will turn the order of the sort.
229. The heading a list is sorted by will show the direction of the sort.
230. A list will keep its search and its location when it is sorted.
231. A list will keep its sort when it is searched.
232. A search of several words will keep only the rows that hold every word.
233. A search will not tell capital letters from small letters.
234. The search of the overview will look in the name and the address of a customer.
235. The search of the list of cleaners will look in the name, the cities, the phone, the email and the username of a cleaner.
236. A list with no row left will say that nothing was found.
237. The choice of location will offer every city of the rows of its list.
238. The choice of location will offer all cities as its first choice.
239. A choice of location will narrow its list without the page being loaded anew.
240. The address of the page will follow a search, so that loading the page anew keeps the search.
241. A sort will follow the alphabet of the chosen language.
242. A row without a value in the column sorted by will come last in both directions.
243. The headings of a list will stay in view when the list is scrolled.
244. The list of a cleaner's own shifts will hold only upcoming shifts.
245. A row of the list of a cleaner's own shifts will include the day, the time, the name of the customer and the address.
246. The list of a cleaner's own shifts will be ordered by time.

## Top bar and navigation

247. The navigation will stand in a side panel at the left of every page of a signed-in user.
248. The side panel will be a row under the top bar in a window narrower than 56rem.
249. A signed-out visitor will be shown no navigation.
250. The navigation of the supervisor will lead to the schedule, the customers page and the cleaners page.
251. The navigation of a cleaner will lead to the schedule and to the list of the cleaner's own shifts.
252. The item of the navigation of the page shown will not be a link.
253. The item of the navigation of the page shown will have a frame.
254. On a page further in than a list, the item of the navigation of that list will be marked and stay a link.
255. The top bar will show the username of the signed-in user.
256. A signed-in user will be able to sign out.
257. The clock will stand to the right of the name of the program.
258. The clock will go on by the second without the page being loaded anew.
259. The clock will show the time of Finland whatever the time zone of the browser.
260. The theme will be chosen from one dropdown menu.
261. The menu of themes will show each theme as its icon and its name.
262. The chosen theme will be remembered in the browser.
263. The automatic theme will follow the light or dark setting of the browser or system.
264. The light theme will be #1A1D38 on white.
265. The language chosen by a signed-out visitor will be remembered in the browser.
266. The user will stay on the same page after choosing a language or a theme.
267. The menus of the top bar will mark the current choice.
268. An icon will label each menu of the top bar.
269. Opening one menu of the top bar will close the other.
270. An open menu of the top bar will lie over the content of the page.
271. The side panel will stay in view when the content of a page is scrolled, except in a window no wider and no higher than 40rem.
272. The pages will be in Finnish until another language is chosen.
273. The title of every page will name the page and the program.
274. The tabs will stand in the middle of the line of the heading of the schedule.

## Popups and forms

275. The popup of a shift will show each cleaner assigned to the shift in a seat.
276. The popup of a shift will show a vacant seat for each cleaner the shift still lacks.
277. The popup of a shift will say when no cleaner is free for the shift.
278. The cleaner for a seat will be picked in a chooser.
279. The list of a chooser will be narrowed while the supervisor types a name.
280. The list of a chooser will open right under its field.
281. The list of a chooser will lie over what is below it.
282. The list of a chooser will be shown only while the chooser is in use.
283. Picking a cleaner in a vacant seat will assign the cleaner at once.
284. A held seat will have a button that opens its chooser over the name of the cleaner.
285. Swapping a cleaner will ask for confirmation first.
286. The question before a swap will name the cleaner of the seat and the cleaner chosen.
287. The button that removes a shift will stand in the popup of the shift.
288. The number of cleaners a shift needs will have a stepper.
289. A shift will not be saved with an end that is not after its start.
290. A weekly recurring shift will not be saved with an end that is not after its start.
291. A shift will not be saved as needing fewer than one cleaner.
292. An absence will not be saved with a last day before its first day.
293. A customer will not be saved without a name, an address and a contact.
294. A form of a customer or of a cleaner that is refused will keep what was typed in it.
295. A refused assignment will say why the cleaner is not assignable.
296. A refused assignment will offer a link back to the customer page.
297. Changing the time of a shift will remove from the shift the cleaners whom the new time blocks.
298. A saved note will be shown on the page of its customer or cleaner.
299. A note will be added and changed in a popup.
300. A popup with a form will have a "Cancel" button that closes it without saving.
301. A popup will close when the user presses Escape, unless the list of a chooser is open in it.
302. A popup will close when the user clicks beside it.
303. The question before removing will be answered with a "Yes" button and a "No" button.
304. The question before removing a shift will open above the popup of the shift and leave that popup open when answered "No".
305. The popup of a shift will open with no list of cleaners open, unless the button that assigns opened it.
306. A popup will be laid over a darkened page.

## Sign-in

307. A failed sign-in will say that the username or the password is wrong.
308. A failed sign-in will keep the username that was typed.
309. A username will be refused for sign-in after five failed sign-ins within fifteen minutes.
310. A user will be signed out twenty hours after signing in.
311. The sign-in form will stand above the middle of the height of the window.

## Other

312. An address that leads to no page will be answered with a page that says the page was not found.
313. A cleaner who asks for a supervisor page will be told that they have no right to the page.
314. A page that says a page was not found or may not be opened will offer a link to the schedule.
315. An hourglass will turn in the middle of the window while a page is loading.
316. The hourglass will show while a search narrows a list.
317. The hourglass will not show when loading takes less than a quarter of a second.
318. The hourglass will not keep the user from clicking.
319. A page that shows a grid will be loaded anew when the date changes, unless a popup is open or a field has been changed.
320. The day of a shift in a list will be written with its weekday before its date.
321. The first column of a grid will stay in view when the grid is scrolled sideways.

## Session

322. A popup will warn a signed-in user one minute before the user is signed out.
323. Closing the warning will not make the session longer.

## Titles

324. The title of a customer page will start with the name of the customer.
325. The title of a cleaner page will start with the name of the cleaner.

## Keyboard

326. Every page will start with a link that leads to the content of the page.
327. The link to the content will be shown only while it has focus.
328. Pressing Escape while the list of a chooser is open will close the list and leave the popup open.
329. Pressing Escape while dragging over slots will give the drag up.
330. Pressing Escape while dragging over days of a month will give the drag up.

## Refused forms

331. A form will mark with a star each field that must be filled in.
332. A form with a field that must be filled in will say what the star means.
333. A refused form of a customer will mark each field that is wrong.
334. A refused form of a cleaner will mark each field that is wrong.
335. A field that is wrong will have a text beside it that says what the field needs.
336. A refused form of a customer will open with focus on its first wrong field.
337. A refused form of a cleaner will open with focus on its first wrong field.
338. A shift refused because its end is not after its start will say that the end must be after the start.
339. A weekly recurring shift refused because its end is not after its start will say that the end must be after the start.
340. The form of a shift will not be sent while its end is not after its start.
341. The form of a weekly recurring shift will not be sent while its end is not after its start.

## Marks that are not colours

342. A one-off shift will have a dashed stripe on a customer page.
343. The present day will have a frame in the schedule of a month.
344. A day of an absence will be hatched wherever it is marked.

## Screen readers

345. Every popup will have a name that a screen reader reads.
346. A menu of the top bar will tell a screen reader what it chooses.
347. A menu of the top bar will tell a screen reader its current choice.
348. No two navigations of a page will have the same name.
349. A shift on a schedule will tell a screen reader whether it has ended, is ongoing or has not begun.
350. A shift on a customer page will tell a screen reader whether it is one-off or weekly recurring.
351. The present day will be marked for a screen reader in every schedule.
352. A day with a shift in the schedule of a year will tell a screen reader the number of its shifts.
353. A day with an unassigned shift in the schedule of a year will tell a screen reader the number of its unassigned shifts.
354. A heading of a weekday in the schedule of a year will tell a screen reader the whole name of the weekday.
355. The heading of a day of an absence in the schedule of a week will tell a screen reader of the absence.
356. The button that opens the popup of a shift will tell a screen reader which shift it opens.
357. The button that assigns will tell a screen reader which shift it assigns.
358. A chooser will tell a screen reader whether its list is open.
359. A screen reader will be told when a page is loading.
360. A screen reader will be told how many rows a search leaves.

## Small windows

361. In a window no wider and no higher than 40rem the whole page will scroll, the top bar and the side panel with it.
362. The schedule of a year will show one month a row in a window narrower than 30rem.