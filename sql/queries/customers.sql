[customer.overview]
SELECT
  customer.id,
  customer.name,
  customer.address,
  customer.customer_since,
  next.date,
  to_char(next.date + next.start_time, 'YYYY-MM-DD HH24:MI') AS next_shift,
  next.start_time,
  next.end_time,
  coalesce(next.staffed, FALSE) AS staffed
FROM customer
LEFT JOIN staffing AS next ON next.id = (
  SELECT shift.id
  FROM shift
  WHERE shift.customer_id = customer.id AND (shift.date, shift.end_time) > (:date, :time)
  ORDER BY shift.date, shift.start_time, shift.id
  LIMIT 1
)
ORDER BY coalesce(next.staffed, FALSE), next.date IS NULL, next.date, next.start_time, customer.name

[customer.addresses]
SELECT address FROM customer

[customer.get]
SELECT
  id,
  name,
  address,
  contact,
  customer_since,
  coalesce((SELECT notes FROM customer_note WHERE customer_id = customer.id), '') AS notes
FROM customer
WHERE id = :id

[customer.note]
INSERT INTO customer_note (customer_id, notes) VALUES (:id, :notes)
ON CONFLICT (customer_id) DO UPDATE SET notes = excluded.notes

[customer.add]
INSERT INTO customer (name, address, contact, customer_since)
VALUES (:name, :address, :contact, :customer_since)
RETURNING id

[customer.change]
UPDATE customer
SET name = :name, address = :address, contact = :contact, customer_since = :customer_since
WHERE id = :id

[customer.remove]
DELETE FROM customer WHERE id = :id

[regular.ofCustomer]
SELECT regular.id, cleaner.id AS cleaner_id, cleaner.name
FROM regular
JOIN cleaner ON cleaner.id = regular.cleaner_id
WHERE regular.customer_id = :customer_id
ORDER BY cleaner.name, regular.id

[regular.offered]
SELECT cleaner.id, cleaner.name
FROM cleaner
WHERE EXISTS (
  SELECT 1 FROM cleaner_city WHERE cleaner_city.cleaner_id = cleaner.id AND cleaner_city.city = :city
)
AND NOT EXISTS (
  SELECT 1 FROM regular WHERE regular.customer_id = :customer_id AND regular.cleaner_id = cleaner.id
)
ORDER BY cleaner.name, cleaner.id

[regular.get]
SELECT id, customer_id FROM regular WHERE id = :id

[regular.add]
INSERT INTO regular (customer_id, cleaner_id)
SELECT customer.id, cleaner.id
FROM customer
JOIN cleaner ON cleaner.id = :cleaner_id
WHERE customer.id = :customer_id
ON CONFLICT DO NOTHING

[regular.remove]
DELETE FROM regular WHERE id = :id

[regular.assign]
INSERT INTO assignment (shift_id, cleaner_id)
SELECT shift.id, regular.cleaner_id
FROM shift
JOIN regular ON regular.customer_id = shift.customer_id
WHERE shift.id = :shift_id
AND EXISTS (
  SELECT 1 FROM cleaner_city WHERE cleaner_city.cleaner_id = regular.cleaner_id AND cleaner_city.city = :city
)
AND NOT EXISTS (
  SELECT 1 FROM blocked WHERE blocked.shift_id = shift.id AND blocked.cleaner_id = regular.cleaner_id
)
ORDER BY regular.id
LIMIT (SELECT cleaners_needed FROM shift WHERE id = :shift_id)
