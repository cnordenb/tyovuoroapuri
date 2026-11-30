[customer.overview]
SELECT
  customer.id,
  customer.name,
  customer.address,
  customer.customer_since,
  next.date,
  next.date || ' ' || next.start_time AS next_shift,
  next.start_time,
  next.end_time,
  coalesce(next.staffed, 0) AS staffed
FROM customer
LEFT JOIN staffing AS next ON next.id = (
  SELECT shift.id
  FROM shift
  WHERE shift.customer_id = customer.id AND (shift.date, shift.end_time) > (:date, :time)
  ORDER BY shift.date, shift.start_time, shift.id
  LIMIT 1
)
ORDER BY coalesce(next.staffed, 0), next.date IS NULL, next.date, next.start_time, customer.name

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

[customer.change]
UPDATE customer
SET name = :name, address = :address, contact = :contact, customer_since = :customer_since
WHERE id = :id

[customer.remove]
DELETE FROM customer WHERE id = :id
