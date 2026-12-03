ALTER TABLE account ALTER COLUMN password_hash DROP NOT NULL;

ALTER TABLE account
  ADD CONSTRAINT account_of_cleaner_has_password CHECK (password_hash IS NOT NULL OR cleaner_id IS NULL);
