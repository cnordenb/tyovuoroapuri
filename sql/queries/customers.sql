[customer.overview]
SELECT
  customer.id,
  customer.name,
  customer.customer_since,
  next.date,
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
SELECT id, name, address, contact, customer_since FROM customer WHERE id = :id

[customer.add]
INSERT INTO customer (name, address, contact, customer_since)
VALUES (:name, :address, :contact, :customer_since)

[customer.change]
UPDATE customer
SET name = :name, address = :address, contact = :contact, customer_since = :customer_since
WHERE id = :id

[customer.remove]
DELETE FROM customer WHERE id = :id
