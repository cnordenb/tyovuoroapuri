[transaction.begin]
BEGIN IMMEDIATE

[transaction.commit]
COMMIT

[transaction.rollback]
ROLLBACK

[account.any]
SELECT id FROM account LIMIT 1

[account.byUsername]
SELECT id, username, password_hash, cleaner_id FROM account WHERE username = :username

[account.add]
INSERT INTO account (username, password_hash, language, cleaner_id)
VALUES (:username, :password_hash, :language, :cleaner_id)

[account.rename]
UPDATE account SET username = :username WHERE cleaner_id = :cleaner_id

[account.setPassword]
UPDATE account SET password_hash = :password_hash WHERE cleaner_id = :cleaner_id

[account.setLanguage]
UPDATE account SET language = :language WHERE id = :id

[session.add]
INSERT INTO session (token_hash, account_id, csrf, expires_at)
VALUES (:token_hash, :account_id, :csrf, :expires_at)

[session.account]
SELECT
  account.id,
  account.username,
  account.language,
  account.cleaner_id,
  account.cleaner_id IS NULL AS supervisor,
  session.csrf,
  session.token_hash
FROM session
JOIN account ON account.id = session.account_id
WHERE session.token_hash = :token_hash AND session.expires_at > :now

[session.remove]
DELETE FROM session WHERE token_hash = :token_hash

[session.prune]
DELETE FROM session WHERE expires_at <= :now

[signin.fail]
INSERT INTO signin_failure (username, at) VALUES (:username, :at)

[signin.failures]
SELECT count(*) AS count FROM signin_failure WHERE username = :username AND at > :since

[signin.prune]
DELETE FROM signin_failure WHERE at <= :since
