[shift.get]
SELECT id, customer_id, recurrence_id, date, start_time, end_time, cleaners_needed FROM shift WHERE id = :id

[shift.add]
INSERT INTO shift (customer_id, recurrence_id, date, start_time, end_time, cleaners_needed)
VALUES (:customer_id, :recurrence_id, :date, :start_time, :end_time, :cleaners_needed)
RETURNING id

[shift.change]
UPDATE shift
SET date = :date, start_time = :start_time, end_time = :end_time, cleaners_needed = :cleaners_needed
WHERE id = :id

[shift.adopt]
UPDATE shift SET recurrence_id = :recurrence_id WHERE id = :id

[shift.remove]
DELETE FROM shift WHERE id = :id

[shift.seated]
SELECT assignment.shift_id, cleaner.id, cleaner.name
FROM assignment
JOIN shift ON shift.id = assignment.shift_id
JOIN cleaner ON cleaner.id = assignment.cleaner_id
WHERE shift.customer_id = :customer_id AND shift.date >= :from AND shift.date <= :to
ORDER BY cleaner.name, cleaner.id

[shift.address]
SELECT customer.address
FROM shift
JOIN customer ON customer.id = shift.customer_id
WHERE shift.id = :shift_id

[shift.candidates]
SELECT shift.id AS shift_id, cleaner.id, cleaner.name
FROM shift
JOIN cleaner_city ON cleaner_city.city = :city
JOIN cleaner ON cleaner.id = cleaner_city.cleaner_id
LEFT JOIN LATERAL (
  SELECT 1 AS found FROM blocked WHERE blocked.shift_id = shift.id AND blocked.cleaner_id = cleaner.id LIMIT 1
) AS refused ON TRUE
WHERE shift.customer_id = :customer_id AND shift.date >= :from AND shift.date <= :to
AND refused.found IS NULL
AND NOT EXISTS (
  SELECT 1 FROM assignment WHERE assignment.shift_id = shift.id AND assignment.cleaner_id = cleaner.id
)
ORDER BY cleaner.name, cleaner.id

[shift.lastOfRecurrence]
SELECT date FROM shift WHERE recurrence_id = :recurrence_id ORDER BY date DESC LIMIT 1

[shift.ofCleaner]
SELECT shift.date, shift.start_time, shift.end_time, customer.name, customer.address
FROM assignment
JOIN shift ON shift.id = assignment.shift_id
JOIN customer ON customer.id = shift.customer_id
WHERE assignment.cleaner_id = :cleaner_id AND (shift.date, shift.end_time) > (:date, :time)
ORDER BY shift.date, shift.start_time, shift.id

[shift.during]
SELECT
  staffing.id,
  staffing.date,
  staffing.start_time,
  staffing.end_time,
  staffing.cleaners_needed,
  CASE WHEN staffing.recurrence_id IS NULL THEN 'oneoff' ELSE 'recurring' END AS kind,
  staffing.recurrence_id IS NULL AS oneoff,
  (staffing.date, staffing.end_time) > (:date, :time) AS upcoming,
  (CAST(:cleaner_id AS BIGINT) IS NULL AND NOT staffing.staffed) AS unassigned,
  customer.id AS customer_id,
  customer.name,
  customer.address,
  CASE
    WHEN (staffing.date, staffing.end_time) <= (:date, :time) THEN 'ended'
    WHEN (staffing.date, staffing.start_time) > (:date, :time) THEN 'coming'
    ELSE 'ongoing'
  END AS state,
  (
    SELECT string_agg(cleaner.name, ', ' ORDER BY cleaner.name)
    FROM assignment
    JOIN cleaner ON cleaner.id = assignment.cleaner_id
    WHERE assignment.shift_id = staffing.id
  ) AS cleaners
FROM staffing
JOIN customer ON customer.id = staffing.customer_id
WHERE staffing.date >= :from AND staffing.date <= :to
AND (CAST(:customer_id AS BIGINT) IS NULL OR staffing.customer_id = :customer_id)
AND (
  CAST(:cleaner_id AS BIGINT) IS NULL
  OR EXISTS (
    SELECT 1 FROM assignment WHERE assignment.shift_id = staffing.id AND assignment.cleaner_id = :cleaner_id
  )
)
ORDER BY staffing.date, staffing.start_time, staffing.id

[assignment.blocked]
SELECT reason FROM blocked WHERE shift_id = :shift_id AND cleaner_id = :cleaner_id
UNION ALL
SELECT 'city'
WHERE NOT EXISTS (SELECT 1 FROM cleaner_city WHERE cleaner_id = :cleaner_id AND city = :city)
LIMIT 1

[assignment.add]
INSERT INTO assignment (shift_id, cleaner_id) VALUES (:shift_id, :cleaner_id)
ON CONFLICT DO NOTHING

[assignment.remove]
DELETE FROM assignment WHERE shift_id = :shift_id AND cleaner_id = :cleaner_id

[recurrence.ofCustomer]
SELECT id, weekday, start_time, end_time, cleaners_needed, until_date
FROM recurrence
WHERE customer_id = :customer_id
ORDER BY weekday, start_time, id

[recurrence.get]
SELECT id, customer_id FROM recurrence WHERE id = :id

[recurrence.add]
INSERT INTO recurrence (customer_id, weekday, start_time, end_time, cleaners_needed, next_date, until_date)
VALUES (:customer_id, :weekday, :start_time, :end_time, :cleaners_needed, :next_date, :until_date)
RETURNING id

[recurrence.due]
SELECT
  recurrence.id,
  recurrence.customer_id,
  recurrence.weekday,
  recurrence.start_time,
  recurrence.end_time,
  recurrence.cleaners_needed,
  greatest(recurrence.next_date, :today) AS first_date,
  least(recurrence.until_date, :horizon) AS last_date,
  customer.address
FROM recurrence
JOIN customer ON customer.id = recurrence.customer_id
WHERE recurrence.next_date <= :horizon
AND (recurrence.until_date IS NULL OR recurrence.next_date <= recurrence.until_date)
ORDER BY recurrence.id
FOR UPDATE OF recurrence

[recurrence.advance]
UPDATE recurrence SET next_date = :next_date WHERE id = :id

[recurrence.change]
UPDATE recurrence
SET start_time = :start_time, end_time = :end_time, cleaners_needed = :cleaners_needed, until_date = :until_date
WHERE id = :id

[recurrence.retime]
UPDATE shift
SET start_time = :start_time, end_time = :end_time, cleaners_needed = :cleaners_needed
WHERE recurrence_id = :id AND (date, start_time) > (:date, :time)

[recurrence.trim]
DELETE FROM shift WHERE recurrence_id = :id AND date > :until_date

[recurrence.remove]
DELETE FROM recurrence WHERE id = :id
