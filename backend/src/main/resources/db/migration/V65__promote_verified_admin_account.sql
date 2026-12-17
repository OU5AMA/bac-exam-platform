-- Promote the configured first admin when the Google-linked account already exists.
-- OAuthUserService also applies this role at a future Google sign-in if the account
-- is created after this migration has run.
UPDATE users
SET role = 'ADMIN',
    account_status = 'ACTIVE',
    enabled = TRUE
WHERE lower(email) = lower('ousamalasri@gmail.com')
  AND oauth_provider = 'GOOGLE';
