-- Independent of existing administrative wallet status.
BEGIN;
ALTER TABLE wallets ADD COLUMN owner_frozen boolean NOT NULL DEFAULT false;
COMMIT;
