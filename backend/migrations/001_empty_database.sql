-- Run once on an empty database. Existing installations must compare their schema first.
BEGIN;
CREATE TABLE users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text UNIQUE NOT NULL,
 phone_number text UNIQUE NOT NULL, password text, provider text NOT NULL DEFAULT 'local', provider_id text,
 role text NOT NULL DEFAULT 'user', is_active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE wallets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL UNIQUE REFERENCES users,
 wallet_id varchar(14) NOT NULL UNIQUE, balance numeric(15,2) NOT NULL DEFAULT 50000.00 CHECK (balance >= 0),
 currency varchar(3) NOT NULL DEFAULT 'INR', status text NOT NULL DEFAULT 'ACTIVE',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE wallet_security (
 wallet_id uuid PRIMARY KEY REFERENCES wallets, upi_pin_hash text NOT NULL,
 failed_attempts integer NOT NULL DEFAULT 0, locked_until timestamptz, pin_created_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE transactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sender_wallet_id uuid NOT NULL REFERENCES wallets,
 receiver_wallet_id uuid NOT NULL REFERENCES wallets, amount numeric(15,2) NOT NULL CHECK (amount > 0),
 currency varchar(3) NOT NULL, status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 completed_at timestamptz, CHECK (sender_wallet_id <> receiver_wallet_id)
);
CREATE TABLE ledger_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), transaction_id uuid NOT NULL REFERENCES transactions,
 wallet_id uuid NOT NULL REFERENCES wallets, entry_type text NOT NULL CHECK (entry_type IN ('DEBIT','CREDIT')),
 amount numeric(15,2) NOT NULL CHECK (amount > 0), balance_before numeric(15,2) NOT NULL,
 balance_after numeric(15,2) NOT NULL, currency varchar(3) NOT NULL, description text,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), UNIQUE (transaction_id, wallet_id)
);
CREATE INDEX ledger_wallet_time ON ledger_entries(wallet_id,created_at DESC,id);
CREATE TABLE idempotency_keys (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users, idempotency_key varchar(100) NOT NULL,
 request_hash text NOT NULL, transaction_id uuid REFERENCES transactions, response_data jsonb, response_status integer,
 status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,idempotency_key)
);
CREATE TABLE notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users, type text NOT NULL,
 title text NOT NULL, message text NOT NULL, data jsonb, is_read boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_time ON notifications(user_id,created_at DESC,id);
CREATE TABLE push_subscriptions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users,
 endpoint text NOT NULL UNIQUE, p256dh text NOT NULL, auth text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX push_subscriptions_user ON push_subscriptions(user_id);
COMMIT;
