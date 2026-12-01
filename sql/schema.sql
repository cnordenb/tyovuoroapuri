CREATE TABLE IF NOT EXISTS cleaner (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS account (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  language TEXT NOT NULL,
  cleaner_id INTEGER UNIQUE REFERENCES cleaner (id) ON DELETE CASCADE
) STRICT;

CREATE TABLE IF NOT EXISTS customer (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  contact TEXT NOT NULL,
  customer_since TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS recurrence (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer (id) ON DELETE CASCADE,
  weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  cleaners_needed INTEGER NOT NULL CHECK (cleaners_needed >= 1),
  next_date TEXT NOT NULL,
  until_date TEXT,
  CHECK (start_time < end_time)
) STRICT;

CREATE TABLE IF NOT EXISTS shift (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer (id) ON DELETE CASCADE,
  recurrence_id INTEGER REFERENCES recurrence (id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  cleaners_needed INTEGER NOT NULL CHECK (cleaners_needed >= 1),
  CHECK (start_time < end_time)
) STRICT;

CREATE INDEX IF NOT EXISTS shift_by_date ON shift (date);

CREATE INDEX IF NOT EXISTS shift_by_customer ON shift (customer_id, date);

CREATE INDEX IF NOT EXISTS shift_by_recurrence ON shift (recurrence_id);

CREATE TABLE IF NOT EXISTS assignment (
  shift_id INTEGER NOT NULL REFERENCES shift (id) ON DELETE CASCADE,
  cleaner_id INTEGER NOT NULL REFERENCES cleaner (id) ON DELETE CASCADE,
  PRIMARY KEY (shift_id, cleaner_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS assignment_by_cleaner ON assignment (cleaner_id);

CREATE TABLE IF NOT EXISTS absence (
  id INTEGER PRIMARY KEY,
  cleaner_id INTEGER NOT NULL REFERENCES cleaner (id) ON DELETE CASCADE,
  from_date TEXT NOT NULL,
  to_date TEXT NOT NULL,
  CHECK (from_date <= to_date)
) STRICT;

CREATE INDEX IF NOT EXISTS absence_by_cleaner ON absence (cleaner_id);

CREATE TABLE IF NOT EXISTS session (
  token_hash TEXT PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  csrf TEXT NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS signin_failure (
  username TEXT NOT NULL,
  at INTEGER NOT NULL
) STRICT;

CREATE VIEW IF NOT EXISTS staffing AS
SELECT
  shift.*,
  (SELECT count(*) FROM assignment WHERE assignment.shift_id = shift.id) AS assigned_count,
  (SELECT count(*) FROM assignment WHERE assignment.shift_id = shift.id) >= shift.cleaners_needed AS staffed
FROM shift;

CREATE VIEW IF NOT EXISTS blocked AS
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
JOIN absence ON shift.date BETWEEN absence.from_date AND absence.to_date;

CREATE TRIGGER IF NOT EXISTS blocked_cleaner_is_not_assigned
BEFORE INSERT ON assignment
WHEN EXISTS (SELECT 1 FROM blocked WHERE shift_id = NEW.shift_id AND cleaner_id = NEW.cleaner_id)
BEGIN
  SELECT RAISE(ABORT, 'blocked');
END;

CREATE TRIGGER IF NOT EXISTS absence_frees_shifts
AFTER INSERT ON absence
BEGIN
  DELETE FROM assignment
  WHERE cleaner_id = NEW.cleaner_id
  AND shift_id IN (SELECT id FROM shift WHERE date BETWEEN NEW.from_date AND NEW.to_date);
END;

CREATE TRIGGER IF NOT EXISTS moved_shift_frees_blocked_cleaners
AFTER UPDATE OF date, start_time, end_time ON shift
BEGIN
  DELETE FROM assignment
  WHERE shift_id = NEW.id
  AND cleaner_id IN (SELECT cleaner_id FROM blocked WHERE shift_id = NEW.id);
END;

CREATE TABLE IF NOT EXISTS customer_note (
  customer_id INTEGER PRIMARY KEY REFERENCES customer (id) ON DELETE CASCADE,
  notes TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS cleaner_note (
  cleaner_id INTEGER PRIMARY KEY REFERENCES cleaner (id) ON DELETE CASCADE,
  notes TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS cleaner_city (
  cleaner_id INTEGER NOT NULL REFERENCES cleaner (id) ON DELETE CASCADE,
  city TEXT NOT NULL,
  PRIMARY KEY (cleaner_id, city)
) STRICT, WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS regular (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer (id) ON DELETE CASCADE,
  cleaner_id INTEGER NOT NULL REFERENCES cleaner (id) ON DELETE CASCADE,
  UNIQUE (customer_id, cleaner_id)
) STRICT;

CREATE VIEW IF NOT EXISTS cleaner_cities AS
SELECT
  cleaner.id AS cleaner_id,
  json_group_array(home.city ORDER BY home.city) FILTER (WHERE home.city IS NOT NULL) AS cities,
  coalesce(string_agg(home.city, ', ' ORDER BY home.city), '') AS city
FROM cleaner
LEFT JOIN cleaner_city AS home ON home.cleaner_id = cleaner.id
GROUP BY cleaner.id;
