[cleaner.list]
SELECT
  cleaner.id,
  cleaner.name,
  cleaner.phone,
  cleaner.email,
  account.username,
  cleaner_cities.cities,
  cleaner_cities.city
FROM cleaner
JOIN account ON account.cleaner_id = cleaner.id
JOIN cleaner_cities ON cleaner_cities.cleaner_id = cleaner.id
ORDER BY cleaner.name, cleaner.id

[cleaner.get]
SELECT
  cleaner.id,
  cleaner.name,
  cleaner.phone,
  cleaner.email,
  account.username,
  cleaner_cities.cities,
  cleaner_cities.city,
  coalesce((SELECT notes FROM cleaner_note WHERE cleaner_id = cleaner.id), '') AS notes
FROM cleaner
JOIN account ON account.cleaner_id = cleaner.id
JOIN cleaner_cities ON cleaner_cities.cleaner_id = cleaner.id
WHERE cleaner.id = :id

[cleaner.note]
INSERT INTO cleaner_note (cleaner_id, notes) VALUES (:id, :notes)
ON CONFLICT (cleaner_id) DO UPDATE SET notes = excluded.notes

[cleaner.placed]
SELECT cleaner_id FROM cleaner_city LIMIT 1

[cleaner.settle]
INSERT INTO cleaner_city (cleaner_id, city)
SELECT cleaner_id, :city FROM account WHERE username = :username AND cleaner_id IS NOT NULL
ON CONFLICT DO NOTHING

[cleaner.leave]
DELETE FROM cleaner_city WHERE cleaner_id = :id

[cleaner.serve]
INSERT INTO cleaner_city (cleaner_id, city) VALUES (:id, :city)
ON CONFLICT DO NOTHING

[cleaner.add]
INSERT INTO cleaner (name, phone, email) VALUES (:name, :phone, :email)
RETURNING id

[cleaner.change]
UPDATE cleaner SET name = :name, phone = :phone, email = :email WHERE id = :id

[cleaner.remove]
DELETE FROM cleaner WHERE id = :id

[absence.ofCleaner]
SELECT id, from_date, to_date
FROM absence
WHERE cleaner_id = :cleaner_id AND to_date >= :date
ORDER BY from_date, id

[absence.spans]
SELECT from_date AS "from", to_date AS "to" FROM absence WHERE cleaner_id = :cleaner_id

[absence.get]
SELECT id, cleaner_id FROM absence WHERE id = :id

[absence.add]
INSERT INTO absence (cleaner_id, from_date, to_date) VALUES (:cleaner_id, :from_date, :to_date)

[absence.remove]
DELETE FROM absence WHERE id = :id
