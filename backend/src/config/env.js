import "dotenv/config";

const required = ["POSTGRES_HOST", "POSTGRES_PORT", "POSTGRES_DB", "POSTGRES_USER", "POSTGRES_PASSWORD",
    "CLIENT_URL", "REDIS_URL", "JWT_SECRET", "JWT_REFRESH_SECRET", "ACCESS_TOKEN_EXPIRES_IN",
    "REFRESH_TOKEN_EXPIRES_IN", "VAPID_SUBJECT", "VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY"];
const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length) throw new Error(`Missing environment variables: ${missing.join(", ")}`);
if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) throw new Error("Use distinct JWT signing keys");
