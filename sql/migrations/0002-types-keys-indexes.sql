DROP VIEW staffing;

DROP VIEW blocked;

DROP VIEW cleaner_cities;

DROP TRIGGER moved_shift_frees_blocked_cleaners ON shift;

ALTER TABLE cleaner ALTER COLUMN id TYPE BIGINT;

ALTER TABLE account
  ALTER COLUMN id TYPE BIGINT,
  ALTER COLUMN cleaner_id TYPE BIGINT;

ALTER TABLE customer
  ALTER COLUMN id TYPE BIGINT,
  ALTER COLUMN customer_since TYPE DATE USING CAST(customer_since AS DATE);

ALTER TABLE recurrence
  ALTER COLUMN id TYPE BIGINT,
  ALTER COLUMN customer_id TYPE BIGINT,
  ALTER COLUMN start_time TYPE TIME USING CAST(start_time AS TIME),
  ALTER COLUMN end_time TYPE TIME USING CAST(end_time AS TIME),
  ALTER COLUMN next_date TYPE DATE USING CAST(next_date AS DATE),
  ALTER COLUMN until_date TYPE DATE USING CAST(until_date AS DATE);

ALTER TABLE shift
  ALTER COLUMN id TYPE BIGINT,
  ALTER COLUMN customer_id TYPE BIGINT,
  ALTER COLUMN recurrence_id TYPE BIGINT,
  ALTER COLUMN date TYPE DATE USING CAST(date AS DATE),
  ALTER COLUMN start_time TYPE TIME USING CAST(start_time AS TIME),
  ALTER COLUMN end_time TYPE TIME USING CAST(end_time AS TIME);

ALTER TABLE assignment
  ALTER COLUMN shift_id TYPE BIGINT,
  ALTER COLUMN cleaner_id TYPE BIGINT;

ALTER TABLE absence
  ALTER COLUMN id TYPE BIGINT,
  ALTER COLUMN cleaner_id TYPE BIGINT,
  ALTER COLUMN from_date TYPE DATE USING CAST(from_date AS DATE),
  ALTER COLUMN to_date TYPE DATE USING CAST(to_date AS DATE);

ALTER TABLE session
  ALTER COLUMN account_id TYPE BIGINT,
  ALTER COLUMN expires_at TYPE TIMESTAMPTZ USING to_timestamp(expires_at);

ALTER TABLE signin_failure
  ALTER COLUMN at TYPE TIMESTAMPTZ USING to_timestamp(at),
  ADD COLUMN id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY;

ALTER TABLE customer_note ALTER COLUMN customer_id TYPE BIGINT;

ALTER TABLE cleaner_note ALTER COLUMN cleaner_id TYPE BIGINT;

ALTER TABLE cleaner_city ALTER COLUMN cleaner_id TYPE BIGINT;

ALTER TABLE regular
  ALTER COLUMN id TYPE BIGINT,
  ALTER COLUMN customer_id TYPE BIGINT,
  ALTER COLUMN cleaner_id TYPE BIGINT;

CREATE INDEX recurrence_by_customer ON recurrence (customer_id);

CREATE INDEX session_by_account ON session (account_id);

CREATE INDEX regular_by_cleaner ON regular (cleaner_id);

CREATE INDEX signin_failure_by_username ON signin_failure (username, at);

CREATE VIEW staffing AS
SELECT
  shift.id,
  shift.customer_id,
  shift.recurrence_id,
  shift.date,
  shift.start_time,
  shift.end_time,
  shift.cleaners_needed,
  (SELECT CAST(count(*) AS INTEGER) FROM assignment WHERE assignment.shift_id = shift.id) AS assigned_count,
  (SELECT count(*) FROM assignment WHERE assignment.shift_id = shift.id) >= shift.cleaners_needed AS staffed
FROM shift;

CREATE VIEW blocked AS
SELECT wanted.id AS shift_id, assignment.cleaner_id AS cleaner_id, 'overlap' AS reason
FROM shift AS wanted
JOIN shift AS other
  ON other.date = wanted.date
  AND other.id <> wanted.id
  AND other.start_time < wanted.end_time
  AND wanted.start_time < other.end_time
JOIN assignment ON assignment.shift_id = other.id
UNION ALL
SELECT shift.id, absence.cleaner_id, 'absent'
FROM shift
JOIN absence ON shift.date >= absence.from_date AND shift.date <= absence.to_date;

CREATE VIEW cleaner_cities AS
SELECT
  cleaner.id AS cleaner_id,
  CAST(coalesce(json_agg(home.city ORDER BY home.city) FILTER (WHERE home.city IS NOT NULL), '[]') AS TEXT)
    AS cities,
  coalesce(string_agg(home.city, ', ' ORDER BY home.city), '') AS city
FROM cleaner
LEFT JOIN cleaner_city AS home ON home.cleaner_id = cleaner.id
GROUP BY cleaner.id;

CREATE OR REPLACE FUNCTION refuse_blocked() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM cleaner WHERE id = NEW.cleaner_id FOR UPDATE;
  IF EXISTS (SELECT 1 FROM blocked WHERE shift_id = NEW.shift_id AND cleaner_id = NEW.cleaner_id) THEN
    RAISE EXCEPTION 'blocked';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION free_absent() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM cleaner WHERE id = NEW.cleaner_id FOR UPDATE;
  DELETE FROM assignment
  WHERE cleaner_id = NEW.cleaner_id
  AND shift_id IN (SELECT id FROM shift WHERE date >= NEW.from_date AND date <= NEW.to_date);
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION free_moved() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1
  FROM cleaner
  WHERE id IN (SELECT cleaner_id FROM assignment WHERE shift_id = NEW.id)
  ORDER BY id
  FOR UPDATE;
  DELETE FROM assignment
  WHERE shift_id = NEW.id
  AND cleaner_id IN (SELECT cleaner_id FROM blocked WHERE shift_id = NEW.id);
  RETURN NULL;
END;
$$;

CREATE TRIGGER moved_shift_frees_blocked_cleaners
AFTER UPDATE OF date, start_time, end_time ON shift
FOR EACH ROW EXECUTE FUNCTION free_moved();
