# WalletX

WalletX is a virtual INR wallet. Users can send money to another wallet, review their ledger, download statements and manage transfer security. New databases use the documented ₹50,000 virtual opening balance.

## Run locally

Use Node 24, npm, PostgreSQL and Redis. Run the backend directly with Node. Create a PostgreSQL database and a dedicated role that owns it. For a new empty database, apply these files in order with the database owner account.

```sh
psql -X -v ON_ERROR_STOP=1 -d walletx -f backend/migrations/001_empty_database.sql
psql -X -v ON_ERROR_STOP=1 -d walletx -f backend/migrations/002_owner_freeze.sql
```

For an existing installation, compare a schema-only dump with the baseline, verify the balance precision and opening default, the unique idempotency constraint and the unique wallet security key. Review and apply only outstanding additive migrations during a maintenance window. Back up first. The application never runs migrations on startup.

In each package, copy `.env.example` to `.env` and install dependencies with `npm ci`. Set database credentials, Redis URL, client origin and two independent random JWT signing keys. In the backend directory run `npx web-push generate-vapid-keys` and put the public and private keys in the backend environment. Copy only the public key into the frontend environment.

Run `npm run dev` in the backend and frontend directories in separate terminals. The default frontend is localhost port 5173 and API is localhost port 3000. Use `npm start` to run the backend without file watching. In production, serve the frontend and API on the same site with HTTPS for cookie authentication.

To run Redis with the supplied Compose configuration, run `docker compose up -d redis` from the repository root. To build the frontend for deployment, run `npm run build` in `frontend`.
