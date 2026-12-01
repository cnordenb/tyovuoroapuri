[ledger.wait]
SELECT pg_advisory_xact_lock(hashtext(current_schema()))

[ledger.make]
CREATE TABLE IF NOT EXISTS migration (
  name TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
)

[ledger.applied]
SELECT name FROM migration WHERE name = :name

[ledger.record]
INSERT INTO migration (name) VALUES (:name)
