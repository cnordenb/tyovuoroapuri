[cleaner.list]
SELECT
  cleaner.id,
  cleaner.name,
  cleaner.phone,
  cleaner.email,
  account.username,
  (SELECT city FROM cleaner_home WHERE cleaner_id = cleaner.id) AS city
FROM cleaner
JOIN account ON account.cleaner_id = cleaner.id
ORDER BY cleaner.name, cleaner.id

[cleaner.get]
SELECT
  cleaner.id,
  cleaner.name,
  cleaner.phone,
  cleaner.email,
  account.username,
  (SELECT city FROM cleaner_home WHERE cleaner_id = cleaner.id) AS city,
  coalesce((SELECT notes FROM cleaner_note WHERE cleaner_id = cleaner.id), '') AS notes
FROM cleaner
JOIN account ON account.cleaner_id = cleaner.id
WHERE cleaner.id = :id

[cleaner.note]
INSERT INTO cleaner_note (cleaner_id, notes) VALUES (:id, :notes)
ON CONFLICT (cleaner_id) DO UPDATE SET notes = excluded.notes

[cleaner.home]
INSERT INTO cleaner_home (cleaner_id, city) VALUES (:id, :city)
ON CONFLICT (cleaner_id) DO UPDATE SET city = excluded.city

[cleaner.add]
INSERT INTO cleaner (name, phone, email) VALUES (:name, :phone, :email)

[cleaner.change]
UPDATE cleaner SET name = :name, phone = :phone, email = :email WHERE id = :id

[cleaner.remove]
DELETE FROM cleaner WHERE id = :id

[absence.ofCleaner]
SELECT id, from_date, to_date
FROM absence
WHERE cleaner_id = :cleaner_id AND to_date >= :date
ORDER BY from_date, id

[absence.get]
SELECT id, cleaner_id FROM absence WHERE id = :id

[absence.add]
INSERT INTO absence (cleaner_id, from_date, to_date) VALUES (:cleaner_id, :from_date, :to_date)

[absence.remove]
DELETE FROM absence WHERE id = :id
